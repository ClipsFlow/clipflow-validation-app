import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { catchError, exhaustMap, map, of, take, takeWhile, timer } from 'rxjs';
import { Session } from '../core/auth/session';

export const POLL_MS = 2_000;
export const MAX_ATTEMPTS = 30;

/**
 * A volta do Stripe. O usuário chega antes do webhook: a tela pergunta ao servidor
 * até a assinatura aparecer, com um teto — e, se ele estourar, diz a verdade.
 */
@Component({
  selector: 'cf-plans-return-page',
  imports: [MatButton, MatProgressBar, RouterLink],
  template: `
    <div class="page">
      <header class="page-header">
        <h1>
          @switch (state()) {
            @case ('waiting') {
              Confirmando o pagamento
            }
            @case ('done') {
              Assinatura ativa
            }
            @case ('late') {
              O pagamento ainda não foi confirmado
            }
          }
        </h1>
      </header>
      @switch (state()) {
        @case ('waiting') {
          <mat-progress-bar mode="indeterminate" aria-label="Confirmando o pagamento" />
          <p class="text muted" role="status">Leva alguns segundos. Você pode sair desta página: a confirmação continua.</p>
        }
        @case ('done') {
          <div class="text enter" role="status">
            <p>O plano {{ planName() }} está valendo. O próximo passo é dizer que canais acompanhar.</p>
            <div class="actions">
              <a mat-flat-button routerLink="/channels">Adicionar canal</a>
              <a mat-stroked-button routerLink="/accounts">Conectar contas</a>
            </div>
          </div>
        }
        @case ('late') {
          <div class="text enter" role="alert">
            <p>
              O Stripe ainda não avisou o ClipFlow. Se o pagamento foi aprovado, o plano aparece sozinho em alguns minutos. Não é
              preciso pagar de novo.
            </p>
            <div class="actions"><a mat-stroked-button routerLink="/plans">Voltar ao plano</a></div>
          </div>
        }
      }
    </div>
  `,
  styles: `
    .text {
      max-width: 60ch;
      padding: 24px 0;
    }

    .actions {
      margin-top: 24px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlansReturnPage {
  private readonly session = inject(Session);

  protected readonly state = signal<'waiting' | 'done' | 'late'>('waiting');
  protected readonly planName = signal('');

  constructor() {
    // O que havia antes do checkout: uma assinatura cancelada não conta como a nova.
    const before = this.session.me()?.subscription;
    const fingerprint = before ? `${before.planCode}|${before.status}|${before.currentPeriodEnd}` : null;

    timer(0, POLL_MS)
      .pipe(
        take(MAX_ATTEMPTS),
        // Resposta lenta não é descartada pela pergunta seguinte.
        exhaustMap(() => this.session.loadProfile().pipe(catchError(() => of(null)))),
        map((me) => me?.subscription ?? null),
        map((subscription) => {
          const active = subscription?.status === 'Active' || subscription?.status === 'Trialing';
          const changed = subscription && `${subscription.planCode}|${subscription.status}|${subscription.currentPeriodEnd}` !== fingerprint;

          // Sem "antes" ativo, qualquer assinatura ativa é a nova.
          return active && (changed || before?.status === 'Active' || before?.status === 'Trialing') ? subscription : null;
        }),
        takeWhile((subscription) => subscription === null, true),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (subscription) => {
          if (subscription) {
            this.planName.set(subscription.planName);
            this.state.set('done');
          }
        },
        complete: () => {
          if (this.state() === 'waiting') {
            this.state.set('late');
          }
        },
      });
  }
}
