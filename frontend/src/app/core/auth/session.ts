import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  catchError,
  defer,
  finalize,
  firstValueFrom,
  from,
  map,
  Observable,
  of,
  retry,
  shareReplay,
  switchMap,
  tap,
  throwError,
  timer,
} from 'rxjs';
import { AccountService } from './account.service';
import { Me, TokenResponse } from './auth.models';

/**
 * A sessão do usuário.
 *
 * O access token fica só em memória e o refresh token, num cookie HttpOnly
 * (CF-102): um XSS não lê nenhum dos dois do disco, e o que roubar da memória
 * vale 15 minutos. Nada vai para localStorage.
 */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly account = inject(AccountService);
  private readonly router = inject(Router);
  private readonly token = signal<string | null>(null);
  private readonly profile = signal<Me | null>(null);
  private renewing: Observable<string> | null = null;

  readonly me = this.profile.asReadonly();
  readonly isAuthenticated = computed(() => this.token() !== null);

  get accessToken(): string | null {
    return this.token();
  }

  /** Ao abrir a página: renasce a sessão do cookie, se houver. Nunca falha. */
  restore(): Promise<void> {
    return firstValueFrom(
      defer(() => this.renew()).pipe(
        // Rede ruim ao abrir não é sessão encerrada: só o 401 é.
        retry({ count: 2, delay: (error, attempt) => (isRefused(error) ? throwError(() => error) : timer(attempt * 1500)) }),
        switchMap(() => this.loadProfile()),
        map(() => undefined),
        catchError(() => {
          this.clear();

          return of(undefined);
        }),
      ),
    );
  }

  login(email: string, password: string): Observable<Me> {
    return this.account.login(email, password).pipe(
      tap((tokens) => this.token.set(tokens.accessToken)),
      switchMap(() => this.loadProfile()),
    );
  }

  /**
   * Renova o access token. Requisições que tomam 401 juntas dividem a mesma
   * renovação: cada uso do refresh token o troca, e duas em paralelo seriam lidas
   * pelo servidor como reuso — que derruba a sessão inteira (CF-014 §3).
   */
  renew(): Observable<string> {
    this.renewing ??= exclusive(() => this.account.refresh()).pipe(
      map((tokens) => {
        this.token.set(tokens.accessToken);

        return tokens.accessToken;
      }),
      finalize(() => (this.renewing = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    return this.renewing;
  }

  loadProfile(): Observable<Me> {
    return this.account.me().pipe(tap((me) => this.profile.set(me)));
  }

  /** Sai: revoga no servidor e limpa aqui, mesmo que a rede falhe. */
  logout(): void {
    this.account
      .logout()
      .pipe(catchError(() => of(undefined)))
      .subscribe(() => {
        this.clear();
        void this.router.navigateByUrl('/login');
      });
  }

  /** A sessão acabou sem o usuário pedir: volta ao login, e de lá para onde estava. */
  expire(): Observable<never> {
    this.clear();
    const here = this.router.url;
    void this.router.navigate(['/login'], { queryParams: here.startsWith('/login') ? {} : { returnUrl: here } });

    return throwError(() => new Error('Sessão encerrada.'));
  }

  private clear(): void {
    this.token.set(null);
    this.profile.set(null);
  }
}

/** Só o 401 diz que a sessão acabou; o resto é rede. */
export function isRefused(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === 401;
}

/**
 * Uma renovação por vez entre as abas: todas dividem o cookie, e cada uso o troca.
 * Duas abas abrindo juntas mandariam o mesmo token, o servidor leria reuso e
 * encerraria a sessão das duas (CF-014 §3).
 */
function exclusive(refresh: () => Observable<TokenResponse>): Observable<TokenResponse> {
  return defer(() =>
    'locks' in navigator
      ? from(navigator.locks.request('clipflow-session', async () => await firstValueFrom(refresh()))).pipe(
          // O tipo da biblioteca diz Promise; em execução já é o valor.
          switchMap(async (tokens) => await tokens),
        )
      : refresh(),
  );
}
