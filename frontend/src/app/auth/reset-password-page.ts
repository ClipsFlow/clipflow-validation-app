import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ApiError } from '../core/api/api-error';
import { AccountService } from '../core/auth/account.service';
import { AuthPage } from './auth-page';
import { PASSWORD_HINT, PASSWORD_MAX, PASSWORD_MIN } from './password';

@Component({
  selector: 'cf-reset-password-page',
  imports: [AuthPage, MatButton, MatError, MatFormField, MatHint, MatInput, MatLabel, ReactiveFormsModule, RouterLink],
  template: `
    <cf-auth-page heading="Nova senha">
      @if (done()) {
        <div class="text enter" role="status">
          <p>Senha trocada. As outras sessões foram encerradas.</p>
          <a mat-flat-button routerLink="/login">Entrar</a>
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field>
            <mat-label>Nova senha</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password" />
            <mat-error>{{ passwordHint }}</mat-error>
            <mat-hint>{{ passwordHint }}</mat-hint>
          </mat-form-field>
          @if (error(); as message) {
            <p class="error" role="alert">{{ message }} <a routerLink="/forgot-password">Pedir outro link</a></p>
          }
          <button mat-flat-button type="submit" [disabled]="sending()">Trocar senha</button>
        </form>
      }
    </cf-auth-page>
  `,
  styleUrl: './auth-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordPage {
  private readonly account = inject(AccountService);

  /** Do link do e-mail. */
  readonly token = input<string>('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    password: ['', [Validators.required, Validators.minLength(PASSWORD_MIN), Validators.maxLength(PASSWORD_MAX)]],
  });
  protected readonly passwordHint = PASSWORD_HINT;
  protected readonly sending = signal(false);
  protected readonly done = signal(false);
  protected readonly error = signal<string | null>(null);

  protected submit(): void {
    if (this.form.invalid || this.sending()) {
      return;
    }

    this.sending.set(true);
    this.error.set(null);
    this.account.resetPassword(this.token(), this.form.getRawValue().password).subscribe({
      next: () => this.done.set(true),
      error: (failure: unknown) => {
        this.error.set(ApiError.from(failure).message);
        this.sending.set(false);
      },
    });
  }
}
