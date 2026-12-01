import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBar } from '@angular/material/progress-bar';
import { filter, Observable } from 'rxjs';
import { load } from '../core/api/load';
import { RelativeTimePipe } from '../core/format/relative-time.pipe';
import { Empty } from '../core/ui/empty';
import { Expand } from '../core/ui/expand';
import { Failure } from '../core/ui/failure';
import { Feedback } from '../core/ui/feedback';
import { Status } from '../core/ui/status';
import { Usage } from '../core/ui/usage';
import { AddChannelDialog } from './add-channel-dialog';
import { ChannelSettingsForm } from './channel-settings-form';
import { describeChannel } from './channel-text';
import { Channel, ChannelCreated, ChannelSettings } from './channels.models';
import { ChannelsService } from './channels.service';

@Component({
  selector: 'cf-channels-page',
  imports: [ChannelSettingsForm, Empty, Expand, Failure, MatButton, MatProgressBar, RelativeTimePipe, RouterLink, Status, Usage],
  templateUrl: './channels-page.html',
  styleUrl: './channels-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelsPage {
  private readonly service = inject(ChannelsService);
  private readonly dialog = inject(MatDialog);
  private readonly feedback = inject(Feedback);

  protected readonly page = load(() => this.service.list());
  protected readonly open = signal<string | null>(null);
  protected readonly busy = signal<string | null>(null);

  protected readonly rows = computed(() =>
    (this.page.value()?.items ?? []).map((channel) => ({
      channel,
      state: describeChannel(channel),
      // Na hora da checagem, "próxima há 1 minuto" não diz nada.
      isNextAhead: new Date(channel.nextCheckAt).getTime() > Date.now(),
    })),
  );
  protected readonly plan = computed(() => this.page.value()?.plan ?? null);
  protected readonly hasPlan = computed(() => (this.plan()?.maxChannels ?? 0) > 0);
  protected readonly isFull = computed(() => {
    const plan = this.plan();

    return plan !== null && plan.maxChannels > 0 && plan.channelsInUse >= plan.maxChannels;
  });

  protected add(): void {
    this.dialog
      .open<AddChannelDialog, void, ChannelCreated>(AddChannelDialog, {
        width: '720px',
        maxWidth: 'calc(100vw - 32px)',
        disableClose: false,
      })
      .afterClosed()
      .pipe(filter((created) => created !== undefined))
      .subscribe((created) => {
        this.page.reload();
        this.feedback.say(
          created.backfillQueued < created.backfillRequested
            ? `Canal adicionado. O limite do mês permite ${created.backfillQueued} dos ${created.backfillRequested} vídeos pedidos.`
            : 'Canal adicionado.',
        );
      });
  }

  protected pause(channel: Channel): void {
    this.act(channel, this.service.pause(channel.id));
  }

  protected resume(channel: Channel): void {
    this.act(channel, this.service.resume(channel.id));
  }

  protected update(channel: Channel, settings: ChannelSettings): void {
    this.act(channel, this.service.update(channel.id, settings));
  }

  protected toggle(channel: Channel): void {
    this.open.update((id) => (id === channel.id ? null : channel.id));
  }

  private act(channel: Channel, action: Observable<Channel>): void {
    this.busy.set(channel.id);
    action.subscribe({
      next: (updated) => {
        this.replace(updated);
        this.busy.set(null);
      },
      error: (failure: unknown) => {
        this.feedback.fail(failure);
        // O valor na tela volta ao do servidor.
        this.replace({ ...channel });
        this.busy.set(null);
      },
    });
  }

  private replace(updated: Channel): void {
    const page = this.page.value();

    if (page) {
      this.page.set({ ...page, items: page.items.map((c) => (c.id === updated.id ? updated : c)) });
    }
  }
}
