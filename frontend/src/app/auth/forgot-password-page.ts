import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ApiError } from '../core/api/api-error';
import { AccountService } from '../core/auth/account.service';
import { AuthPage } from './auth-page';

@Component({
  selector: 'cf-forgot-password-page',
  imports: [AuthPage, MatButton, MatError, MatFormField, MatInput, MatLabel, ReactiveFormsModule, RouterLink],
  template: `
    <cf-auth-page heading="Redefinir senha">
      @if (sent()) {
        <div class="text enter" role="status">
          <p>Se houver uma conta com este e-mail, o link para redefinir a senha chega em instantes. Ele vale por uma hora.</p>
          <a routerLink="/login">Voltar para entrar</a>
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field>
            <mat-label>E-mail</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="username" autocapitalize="none" />
            <mat-error>Informe um e-mail válido.</mat-error>
          </mat-form-field>
          @if (error(); as message) {
            <p class="error" role="alert">{{ message }}</p>
          }
          <button mat-flat-button type="submit" [disabled]="sending()">Enviar link</button>
        </form>
        <div class="links"><a routerLink="/login">Voltar</a></div>
      }
    </cf-auth-page>
  `,
  styleUrl: './auth-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordPage {
  private readonly account = inject(AccountService);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
  });
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal<string | null>(null);

  protected submit(): void {
    if (this.form.invalid || this.sending()) {
      return;
    }

    this.sending.set(true);
    this.account.forgotPassword(this.form.getRawValue().email.trim()).subscribe({
      next: () => this.sent.set(true),
      error: (failure: unknown) => {
        this.error.set(ApiError.from(failure).message);
        this.sending.set(false);
      },
    });
  }
}
