import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, map, Observable } from 'rxjs';
import { ApiError } from '../api/api-error';
import { ConfirmData, ConfirmDialog } from './confirm-dialog';

/** O retorno de uma ação: aviso, falha e confirmação. */
@Injectable({ providedIn: 'root' })
export class Feedback {
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  say(message: string): void {
    this.snackBar.open(message);
  }

  fail(error: unknown): void {
    this.snackBar.open(ApiError.from(error).message, 'Fechar', { duration: 10_000 });
  }

  /** Emite só se o usuário confirmou. */
  confirm(data: ConfirmData): Observable<void> {
    return this.dialog
      .open<ConfirmDialog, ConfirmData, boolean>(ConfirmDialog, { data, width: '440px', maxWidth: 'calc(100vw - 32px)' })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        map(() => undefined),
      );
  }
}
