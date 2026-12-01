import { ChangeDetectionStrategy, Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { catchError, of } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { AccountService } from '../core/auth/account.service';
import { Session } from '../core/auth/session';
import { AuthPage } from './auth-page';

/** O link do e-mail de confirmação. Funciona com ou sem sessão aberta. */
@Component({
  selector: 'cf-confirm-email-page',
  imports: [AuthPage, MatButton, MatProgressBar, RouterLink],
  template: `
    <cf-auth-page heading="Confirmação de e-mail">
      @switch (state()) {
        @case ('sending') {
          <mat-progress-bar mode="indeterminate" aria-label="Confirmando" />
        }
        @case ('done') {
          <div class="text enter" role="status">
            <p>E-mail confirmado.</p>
            <a mat-flat-button [routerLink]="signedIn() ? '/plans' : '/login'">{{ signedIn() ? 'Ver planos' : 'Entrar' }}</a>
          </div>
        }
        @case ('failed') {
          <div class="text enter" role="alert">
            <p class="error">{{ error() }}</p>
            <a routerLink="/settings">Enviar outro link</a>
          </div>
        }
      }
    </cf-auth-page>
  `,
  styleUrl: './auth-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmEmailPage implements OnInit {
  private readonly account = inject(AccountService);
  private readonly session = inject(Session);

  readonly token = input<string>('');

  protected readonly state = signal<'sending' | 'done' | 'failed'>('sending');
  protected readonly error = signal('');
  protected readonly signedIn = this.session.isAuthenticated;

  ngOnInit(): void {
    this.account.confirmEmail(this.token()).subscribe({
      next: () => {
        this.state.set('done');

        if (this.signedIn()) {
          this.session.loadProfile().pipe(catchError(() => of(null))).subscribe();
        }
      },
      error: (failure: unknown) => {
        this.error.set(ApiError.from(failure).message);
        this.state.set('failed');
      },
    });
  }
}
