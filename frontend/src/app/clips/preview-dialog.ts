import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { Clip } from './clips.models';

export interface PreviewData {
  clip: Clip;
  url: string;
  /** Se há decisão a tomar. */
  canDecide: boolean;
}

export type PreviewDecision = 'approve' | 'reject';

/** O clipe como vai ao ar: o vídeo, o título e a descrição. */
@Component({
  selector: 'cf-preview-dialog',
  imports: [MatButton, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle],
  template: `
    <h2 mat-dialog-title>{{ data.clip.title ?? 'Clipe' }}</h2>
    <mat-dialog-content>
      <video [src]="data.url" controls autoplay playsinline></video>
      @if (data.clip.description) {
        <p>{{ data.clip.description }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Fechar</button>
      @if (data.canDecide) {
        <button mat-stroked-button type="button" mat-dialog-close="reject">Reprovar</button>
        <button mat-flat-button type="button" mat-dialog-close="approve">Aprovar e publicar</button>
      }
    </mat-dialog-actions>
  `,
  styles: `
    mat-dialog-content {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }

    video {
      width: auto;
      height: min(60dvh, 560px);
      aspect-ratio: 9 / 16;
      background: #000;
    }

    p {
      white-space: pre-line;
    }

    @media (max-width: 720px) {
      mat-dialog-content {
        grid-template-columns: 1fr;
      }

      video {
        height: 52dvh;
        margin: 0 auto;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreviewDialog {
  protected readonly data = inject<PreviewData>(MAT_DIALOG_DATA);
}
