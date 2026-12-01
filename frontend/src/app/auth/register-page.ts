import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { switchMap } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { AccountService } from '../core/auth/account.service';
import { Session } from '../core/auth/session';
import { AuthPage } from './auth-page';
import { PASSWORD_HINT, PASSWORD_MAX, PASSWORD_MIN } from './password';

@Component({
  selector: 'cf-register-page',
  imports: [AuthPage, MatButton, MatError, MatFormField, MatHint, MatInput, MatLabel, ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.html',
  styleUrl: './auth-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPage {
  private readonly account = inject(AccountService);
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(PASSWORD_MIN), Validators.maxLength(PASSWORD_MAX)]],
  });
  protected readonly passwordHint = PASSWORD_HINT;
  protected readonly sending = signal(false);
  protected readonly error = signal<ApiError | null>(null);

  protected get emailTaken(): boolean {
    return this.error()?.code === 'Account.Register.EmailAlreadyRegistered';
  }

  protected submit(): void {
    if (this.form.invalid || this.sending()) {
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.sending.set(true);
    this.error.set(null);
    this.account
      .register(email.trim(), password)
      .pipe(switchMap(() => this.session.login(email.trim(), password)))
      .subscribe({
        next: () => void this.router.navigateByUrl('/plans'),
        error: (failure: unknown) => {
          this.error.set(ApiError.from(failure));
          this.sending.set(false);
        },
      });
  }
}
