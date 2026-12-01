import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { load } from '../core/api/load';
import { AccountService } from '../core/auth/account.service';
import { Session } from '../core/auth/session';
import { Failure } from '../core/ui/failure';
import { Feedback } from '../core/ui/feedback';
import { Status } from '../core/ui/status';
import { NotificationPreference, NotificationsService, NotificationType } from './notifications.service';

const LABELS: Record<NotificationType, { label: string; detail: string }> = {
  ClipsAwaitingApproval: {
    label: 'Clipes esperando revisão',
    detail: 'Quando um canal com revisão tem clipes prontos.',
  },
  ClipsAwaitingSocialAccount: {
    label: 'Clipes sem conta para publicar',
    detail: 'Quando há clipes prontos e nenhuma conta conectada.',
  },
  VodWithoutClips: {
    label: 'Vídeo sem clipes',
    detail: 'Quando um vídeo foi processado e nenhum trecho atingiu a nota mínima.',
  },
};

@Component({
  selector: 'cf-settings-page',
  imports: [Failure, MatButton, MatProgressBar, MatSlideToggle, Status],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly session = inject(Session);
  private readonly account = inject(AccountService);
  private readonly notifications = inject(NotificationsService);
  private readonly feedback = inject(Feedback);

  protected readonly me = this.session.me;
  protected readonly preferences = load(() => this.notifications.list());
  protected readonly labels = LABELS;
  protected readonly sending = signal(false);

  protected resendConfirmation(): void {
    this.sending.set(true);
    this.account.resendConfirmation().subscribe({
      next: () => {
        this.feedback.say('Enviamos outro link de confirmação.');
        this.sending.set(false);
      },
      error: (failure: unknown) => {
        this.feedback.fail(failure);
        this.sending.set(false);
        this.session.loadProfile().subscribe({ error: () => undefined });
      },
    });
  }

  protected changePassword(): void {
    const me = this.me();

    if (!me) {
      return;
    }

    this.sending.set(true);
    this.account.forgotPassword(me.email).subscribe({
      next: () => {
        this.feedback.say('Enviamos o link para trocar a senha.');
        this.sending.set(false);
      },
      error: (failure: unknown) => {
        this.feedback.fail(failure);
        this.sending.set(false);
      },
    });
  }

  protected toggle(preference: NotificationPreference, enabled: boolean): void {
    this.notifications.set(preference.type, enabled).subscribe({
      error: (failure: unknown) => {
        this.feedback.fail(failure);
        this.preferences.reload();
      },
    });
  }
}
