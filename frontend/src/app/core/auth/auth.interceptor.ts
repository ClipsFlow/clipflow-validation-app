import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { ANONYMOUS } from './account.service';
import { isRefused, Session } from './session';

/**
 * Põe o access token em toda chamada autenticada e, no 401, renova uma vez e
 * refaz a requisição. Só se a renovação falhar a sessão acaba.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.context.get(ANONYMOUS) || !request.url.startsWith('/api/')) {
    return next(request);
  }

  const session = inject(Session);
  const token = session.accessToken;

  return next(token ? withToken(request, token) : request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }

      return session.renew().pipe(
        // Rede fora na renovação é erro da chamada, não fim da sessão.
        catchError((failure: unknown) => (isRefused(failure) ? session.expire() : throwError(() => failure))),
        // Fora do catchError: um 401 na segunda vez sobe como erro, sem novo ciclo.
        switchMap((fresh) => next(withToken(request, fresh))),
      );
    }),
  );
};

function withToken(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
