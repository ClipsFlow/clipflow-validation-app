import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Uso contra um limite: "3 de 5 canais", com a barra. */
@Component({
  selector: 'cf-usage',
  template: `
    <div class="text">
      <span>{{ label() }}</span>
      <span class="value">{{ used() }} de {{ max() }}</span>
    </div>
    <div
      class="track"
      role="meter"
      [attr.aria-label]="label()"
      [attr.aria-valuenow]="used()"
      aria-valuemin="0"
      [attr.aria-valuemax]="max()"
    >
      <div class="fill" [class.full]="isFull()" [style.transform]="'scaleX(' + ratio() + ')'"></div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 200px;
    }

    .text {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 8px;
    }

    .value {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }

    .track {
      height: 4px;
      background: var(--line);
    }

    .fill {
      height: 100%;
      background: var(--ink);
      transform-origin: left;
      transition: transform 400ms var(--ease);
    }

    .fill.full {
      background: var(--wait);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Usage {
  readonly label = input.required<string>();
  readonly used = input.required<number>();
  readonly max = input.required<number>();

  protected readonly ratio = computed(() => (this.max() > 0 ? Math.min(1, this.used() / this.max()) : 0));
  protected readonly isFull = computed(() => this.max() > 0 && this.used() >= this.max());
}
