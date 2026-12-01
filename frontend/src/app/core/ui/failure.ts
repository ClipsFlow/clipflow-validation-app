import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { ApiError } from '../api/api-error';

/** Uma seção que não carregou: o motivo e o caminho para tentar de novo. */
@Component({
  selector: 'cf-failure',
  imports: [MatButton],
  template: `
    <p>{{ error().message }}</p>
    <button mat-stroked-button type="button" (click)="retry.emit()">Tentar de novo</button>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 24px 0;
      border-bottom: 1px solid var(--line);
      color: var(--fail);
    }
  `,
  host: { role: 'alert' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Failure {
  readonly error = input.required<ApiError>();
  readonly retry = output();
}
