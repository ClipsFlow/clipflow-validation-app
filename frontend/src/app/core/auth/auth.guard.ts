import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

/** Rota de quem entrou: sem sessão, vai ao login e volta para cá depois. */
export const authenticated: CanActivateFn = (_route, state) => {
  const session = inject(Session);

  return session.isAuthenticated() || inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Rota de quem ainda não entrou: com sessão, vai para dentro. */
export const anonymousOnly: CanActivateFn = () => !inject(Session).isAuthenticated() || inject(Router).createUrlTree(['/']);
