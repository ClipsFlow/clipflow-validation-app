import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatOption, MatSelect } from '@angular/material/select';
import { ApiError } from '../core/api/api-error';
import { ChannelSettingsForm } from './channel-settings-form';
import { ChannelCreated, Framing } from './channels.models';
import { ChannelsService } from './channels.service';

@Component({
  selector: 'cf-add-channel-dialog',
  imports: [
    ChannelSettingsForm,
    FormsModule,
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    MatOption,
    MatProgressBar,
    MatSelect,
    RouterLink,
  ],
  templateUrl: './add-channel-dialog.html',
  styleUrl: './add-channel-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddChannelDialog {
  private readonly channels = inject(ChannelsService);
  private readonly dialogRef = inject<MatDialogRef<AddChannelDialog, ChannelCreated>>(MatDialogRef);

  protected readonly channel = signal('');
  protected readonly backfillCount = signal(0);
  protected readonly requiresApproval = signal(false);
  protected readonly minViralityScore = signal(60);
  protected readonly framing = signal<Framing>('CenterCrop');
  protected readonly saving = signal(false);
  protected readonly error = signal<ApiError | null>(null);
  protected readonly backfillOptions = [0, 1, 2, 3, 4, 5];

  protected get needsPlan(): boolean {
    const code = this.error()?.code;

    return code === 'Monitoring.Plan.ChannelLimitReached' || code === 'Monitoring.Subscription.Inactive';
  }

  protected save(): void {
    const channel = this.channel().trim();

    if (!channel || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.channels
      .add({
        platform: 'YouTube',
        channel,
        backfillCount: this.backfillCount(),
        requiresApproval: this.requiresApproval(),
        minViralityScore: this.minViralityScore(),
        framing: this.framing(),
      })
      .subscribe({
        next: (created) => this.dialogRef.close(created),
        error: (failure: unknown) => {
          this.error.set(ApiError.from(failure));
          this.saving.set(false);
        },
      });
  }
}
