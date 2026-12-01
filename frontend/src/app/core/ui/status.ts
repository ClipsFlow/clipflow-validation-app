import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type StatusTone = 'ok' | 'wait' | 'fail' | 'run' | 'off';

/** Um estado em uma palavra, com a cor dele. A palavra diz; a cor só reforça. */
@Component({
  selector: 'cf-status',
  template: '<i></i><ng-content />',
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      font-weight: 500;
    }

    i {
      width: 8px;
      height: 8px;
      background: currentColor;
      transition: background-color 200ms var(--ease);
    }

    :host([tone='ok']) {
      color: var(--ok);
    }

    :host([tone='wait']) {
      color: var(--wait);
    }

    :host([tone='fail']) {
      color: var(--fail);
    }

    :host([tone='run']) {
      color: var(--run);
    }

    :host([tone='run']) i {
      animation: pulse 1.4s ease-in-out infinite;
    }

    :host([tone='off']) {
      color: var(--muted);
    }

    @keyframes pulse {
      50% {
        opacity: 0.25;
      }
    }
  `,
  host: { '[attr.tone]': 'tone()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Status {
  readonly tone = input<StatusTone>('off');
}
