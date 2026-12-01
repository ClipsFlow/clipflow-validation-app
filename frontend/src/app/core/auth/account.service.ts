import { HttpClient, HttpContext, HttpContextToken } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Me, TokenResponse } from './auth.models';

/** Chamada que não leva o access token nem passa pela renovação. */
export const ANONYMOUS = new HttpContextToken<boolean>(() => false);

const anonymous = () => new HttpContext().set(ANONYMOUS, true);

/**
 * A Account API: sessão, cadastro e perfil.
 *
 * O refresh token não aparece aqui: ele vive num cookie HttpOnly que o navegador
 * manda sozinho para `/api/account/auth`, fora do alcance do JavaScript.
 */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/account`;

  register(email: string, password: string): Observable<void> {
    return this.http
      .post(`${this.base}/register`, { email, password }, { context: anonymous() })
      .pipe(map(() => undefined));
  }

  login(email: string, password: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(
      `${this.base}/login`,
      { email, password },
      { context: anonymous(), headers: { 'X-Session-Transport': 'cookie' } },
    );
  }

  refresh(): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.base}/auth/refresh`, {}, { context: anonymous() });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/logout`, {}, { context: anonymous() });
  }

  forgotPassword(email: string): Observable<void> {
    return this.http
      .post(`${this.base}/auth/forgot-password`, { email }, { context: anonymous() })
      .pipe(map(() => undefined));
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<void>(
      `${this.base}/auth/reset-password`,
      { token, newPassword },
      { context: anonymous() },
    );
  }

  confirmEmail(token: string): Observable<void> {
    return this.http
      .get(`${this.base}/auth/confirm-email`, { params: { token }, context: anonymous() })
      .pipe(map(() => undefined));
  }

  resendConfirmation(): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/resend-confirmation`, {});
  }

  me(): Observable<Me> {
    return this.http.get<Me>(`${this.base}/me`);
  }
}
