import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Lista sem itens: o que falta e o próximo passo. */
@Component({
  selector: 'cf-empty',
  template: `
    <h2>{{ heading() }}</h2>
    <p class="muted"><ng-content /></p>
    <ng-content select="[action]" />
  `,
  styles: `
    :host {
      display: block;
      max-width: 520px;
      padding: 56px 0;
      animation: enter 220ms var(--ease) backwards;
    }

    p {
      margin: 8px 0 20px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Empty {
  readonly heading = input.required<string>();
}
