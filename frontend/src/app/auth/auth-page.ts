import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** A moldura das telas de quem ainda não entrou. */
@Component({
  selector: 'cf-auth-page',
  imports: [RouterLink],
  template: `
    <a class="brand" routerLink="/login">ClipFlow</a>
    <main class="enter">
      <h1>{{ heading() }}</h1>
      <ng-content />
    </main>
  `,
  styleUrl: './auth-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthPage {
  readonly heading = input.required<string>();
}
