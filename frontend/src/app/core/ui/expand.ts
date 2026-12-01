import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Conteúdo que abre e fecha no lugar, pela altura dele. */
@Component({
  selector: 'cf-expand',
  template: '<div [inert]="!open()"><ng-content /></div>',
  styles: `
    :host {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 240ms var(--ease);
    }

    :host(.open) {
      grid-template-rows: 1fr;
    }

    div {
      min-height: 0;
      overflow: hidden;
    }
  `,
  host: { '[class.open]': 'open()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Expand {
  readonly open = input.required<boolean>();
}
