import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe, DOCUMENT } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatOption, MatSelect } from '@angular/material/select';
import { forkJoin, switchMap } from 'rxjs';
import { load } from '../core/api/load';
import { Failure } from '../core/ui/failure';
import { Feedback } from '../core/ui/feedback';
import { Status } from '../core/ui/status';
import { ACCOUNT_STATUS, describeConnected, describeConnectError, REVOKE_HELP } from './account-text';
import { Platform, SocialAccount } from './accounts.models';
import { AccountsService } from './accounts.service';

@Component({
  selector: 'cf-accounts-page',
  imports: [DatePipe, Failure, MatButton, MatFormField, MatLabel, MatOption, MatProgressBar, MatSelect, Status],
  templateUrl: './accounts-page.html',
  styleUrl: './accounts-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsPage implements OnInit {
  private readonly service = inject(AccountsService);
  private readonly feedback = inject(Feedback);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  protected readonly data = load(() => forkJoin({ platforms: this.service.platforms(), accounts: this.service.list() }));
  protected readonly busy = signal<string | null>(null);
  /** O resultado da volta da rede, fixo na tela até a próxima ação. */
  protected readonly notice = signal<{ text: string; failed: boolean } | null>(null);

  protected readonly sections = computed(() => {
    const data = this.data.value();

    return (data?.platforms ?? []).map((platform) => ({
      platform,
      accounts: data!.accounts
        .filter((account) => account.platform === platform.platform && account.status !== 'Revoked')
        .map((account) => ({ account, state: ACCOUNT_STATUS[account.status] })),
    }));
  });

  protected readonly clipCounts = Array.from({ length: 20 }, (_, i) => i + 1);

  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap;
    const connected = query.get('connected');
    const error = query.get('error');

    if (connected) {
      this.notice.set({ text: describeConnected(connected), failed: false });
    } else if (error) {
      this.notice.set({ text: describeConnectError(query.get('platform') ?? '', error), failed: true });
    }

    if (connected || error) {
      // O resultado não volta ao recarregar a página.
      void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
    }
  }

  protected connect(platform: Platform): void {
    this.busy.set(platform.platform);
    this.notice.set(null);
    this.service.connect(platform.platform).subscribe({
      next: (url) => this.document.location.assign(url),
      error: (failure: unknown) => {
        this.feedback.fail(failure);
        this.busy.set(null);
      },
    });
  }

  protected setMaxClips(account: SocialAccount, maxClipsPerVod: number): void {
    this.service.setMaxClips(account.id, maxClipsPerVod).subscribe({
      next: () => this.feedback.say('Ajuste salvo.'),
      error: (failure: unknown) => {
        this.feedback.fail(failure);
        this.data.reload();
      },
    });
  }

  protected disconnect(account: SocialAccount): void {
    this.feedback
      .confirm({
        title: `Desconectar ${account.displayName}?`,
        message: 'O ClipFlow para de publicar nesta conta, e as publicações que esperam na fila são canceladas.',
        action: 'Desconectar',
      })
      .pipe(
        switchMap(() => {
          this.busy.set(account.id);

          return this.service.disconnect(account.id);
        }),
      )
      .subscribe({
        next: (result) => {
          this.busy.set(null);
          this.data.reload();
          this.notice.set(
            result.revokedOnPlatform
              ? { text: 'Conta desconectada.', failed: false }
              : { text: `Conta desconectada aqui. ${REVOKE_HELP[account.platform]}`, failed: false },
          );
        },
        error: (failure: unknown) => {
          this.busy.set(null);
          this.feedback.fail(failure);
        },
      });
  }
}
