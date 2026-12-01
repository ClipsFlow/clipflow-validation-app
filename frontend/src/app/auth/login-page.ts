import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ApiError } from '../core/api/api-error';
import { Session } from '../core/auth/session';
import { AuthPage } from './auth-page';

@Component({
  selector: 'cf-login-page',
  imports: [AuthPage, MatButton, MatError, MatFormField, MatInput, MatLabel, ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.html',
  styleUrl: './auth-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  readonly returnUrl = input<string>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);

  protected submit(): void {
    if (this.form.invalid || this.sending()) {
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.sending.set(true);
    this.error.set(null);
    this.session.login(email.trim(), password).subscribe({
      next: () => void this.router.navigateByUrl(this.destination()),
      error: (failure: unknown) => {
        const error = ApiError.from(failure);
        // Uma mensagem só para credencial inválida, como a API: dizer qual das
        // duas está errada revelaria quem tem conta.
        this.error.set(error.status === 401 ? 'E-mail ou senha inválidos.' : error.message);
        this.sending.set(false);
      },
    });
  }

  /** Só caminho interno: um returnUrl para outro site seria redirecionamento aberto. */
  private destination(): string {
    const url = this.returnUrl() ?? '/';

    return url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/\\') && !url.startsWith('/login') ? url : '/';
  }
}
