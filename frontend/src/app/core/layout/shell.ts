import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Session } from '../auth/session';

/** A moldura de quem entrou: navegação em cima no desktop, embaixo no celular. */
@Component({
  selector: 'cf-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  private readonly session = inject(Session);

  protected readonly links = [
    { path: '/clips', label: 'Clipes' },
    { path: '/channels', label: 'Canais' },
    { path: '/accounts', label: 'Contas' },
    { path: '/plans', label: 'Plano' },
  ];

  protected logout(): void {
    this.session.logout();
  }
}
