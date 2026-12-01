import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatProgressBar } from '@angular/material/progress-bar';
import { catchError, EMPTY, filter, Observable, Subscription, switchMap, timer } from 'rxjs';
import { SocialAccount } from '../accounts/accounts.models';
import { AccountsService } from '../accounts/accounts.service';
import { ApiError } from '../core/api/api-error';
import { load } from '../core/api/load';
import { DurationPipe } from '../core/format/duration.pipe';
import { RelativeTimePipe } from '../core/format/relative-time.pipe';
import { Empty } from '../core/ui/empty';
import { Failure } from '../core/ui/failure';
import { Feedback } from '../core/ui/feedback';
import { Status } from '../core/ui/status';
import { describeClip, describeVod, isAwaitingDecision, isExpired, networkName, thumbnailOf, VOD_STEPS } from './clip-text';
import { Clip, ClipFilter, VodRow } from './clips.models';
import { ClipsService } from './clips.service';
import { PreviewData, PreviewDecision, PreviewDialog } from './preview-dialog';

type Filter = 'all' | 'pending' | 'failed';

const PAGE_SIZE = 20;
const POLL_MS = 15_000;
const FILTERS: Record<Filter, ClipFilter> = { all: {}, pending: { awaitingDecision: true }, failed: { status: 'Failed' } };

@Component({
  selector: 'cf-clips-page',
  imports: [
    DurationPipe,
    Empty,
    Failure,
    MatButton,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    MatProgressBar,
    RelativeTimePipe,
    RouterLink,
    Status,
  ],
  templateUrl: './clips-page.html',
  styleUrl: './clips-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClipsPage {
  private readonly service = inject(ClipsService);
  private readonly accountsService = inject(AccountsService);
  private readonly dialog = inject(MatDialog);
  private readonly feedback = inject(Feedback);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'pending', label: 'Esperando você' },
    { value: 'failed', label: 'Com falha' },
  ];
  protected readonly steps = VOD_STEPS;
  protected readonly filter = signal<Filter>('all');
  protected readonly busy = signal<string | null>(null);

  protected readonly clips = signal<Clip[] | null>(null);
  protected readonly total = signal(0);
  protected readonly loading = signal(false);
  protected readonly error = signal<ApiError | null>(null);
  private nextPage = 1;
  private loadingClips: Subscription | null = null;

  /** Quantos esperam decisão, em qualquer filtro. */
  protected readonly pending = load(() => this.service.list(1, 1, FILTERS.pending));
  private readonly accounts = load(() => this.accountsService.list());
  protected readonly usableAccounts = computed(() => (this.accounts.value() ?? []).filter((a) => a.status === 'Active'));

  protected readonly vods = signal<VodRow[]>([]);
  protected readonly processing = computed(() =>
    this.vods()
      .map((row) => ({ row, state: describeVod(row) }))
      // O que está em andamento, e o que terminou sem clipe: o resto já é a lista.
      .filter(({ row, state }) => !state.finished || (state.done < 5 ? true : row.progress?.clipCount === 0))
      .slice(0, 8),
  );
  private readonly titles = computed(() => new Map(this.vods().map((row) => [row.vod.id, row.vod])));

  protected readonly rows = computed(() =>
    (this.clips() ?? []).map((clip) => ({
      clip,
      state: describeClip(clip),
      expired: isExpired(clip),
      thumbnail: thumbnailOf(clip),
      source: this.titles().get(clip.vodId) ?? null,
      canDecide: isAwaitingDecision(clip),
      hasFile: ['Ready', 'PendingApproval', 'Approved', 'Rejected'].includes(clip.status) && !isExpired(clip),
      // Onde já está publicado não se publica de novo: seria um post repetido.
      targets:
        ['Ready', 'Approved'].includes(clip.status) && !isExpired(clip)
          ? this.usableAccounts().filter((account) => !clip.publications.some((p) => networkName(p.platform) === networkName(account.platform) && p.status === 'Published'))
          : [],
    })),
  );
  protected readonly hasMore = computed(() => (this.clips()?.length ?? 0) < this.total());

  constructor() {
    effect(() => {
      this.filter();
      untracked(() => this.reload());
    });

    // Um vídeo leva dezenas de minutos: a tela acompanha sozinha, e para de
    // perguntar quando o usuário sai dela (takeUntilDestroyed) ou da aba.
    timer(0, POLL_MS)
      .pipe(
        filter((tick) => tick === 0 || !this.document.hidden),
        switchMap(() => this.service.vods().pipe(catchError(() => EMPTY))),
        takeUntilDestroyed(),
      )
      .subscribe((vods) => this.onVods(vods));
  }

  protected networkName = networkName;

  protected reload(): void {
    this.nextPage = 1;
    this.fetch();
  }

  protected more(): void {
    this.fetch();
  }

  protected preview(clip: Clip): void {
    this.busy.set(clip.id);
    this.service.downloadUrl(clip.id).subscribe({
      next: (url) => {
        this.busy.set(null);
        this.dialog
          .open<PreviewDialog, PreviewData, PreviewDecision>(PreviewDialog, {
            data: { clip, url, canDecide: isAwaitingDecision(clip) },
            width: '760px',
            maxWidth: 'calc(100vw - 32px)',
          })
          .afterClosed()
          .subscribe((decision) => {
            if (decision === 'approve') {
              this.approve(clip);
            } else if (decision === 'reject') {
              this.reject(clip);
            }
          });
      },
      error: (failure: unknown) => this.fail(failure),
    });
  }

  protected approve(clip: Clip): void {
    this.act(clip, this.service.approve(clip.id), 'Clipe aprovado. A publicação começa em instantes.');
  }

  protected reject(clip: Clip): void {
    this.feedback
      .confirm({
        title: 'Reprovar este clipe?',
        message: 'Ele não será publicado, e a decisão não pode ser desfeita.',
        action: 'Reprovar',
      })
      .subscribe(() => this.act(clip, this.service.reject(clip.id), 'Clipe reprovado.'));
  }

  protected republish(clip: Clip, account: SocialAccount): void {
    this.act(clip, this.service.republish(clip.id, account.id), `Pedido de publicação em ${account.displayName} enviado.`);
  }

  protected download(clip: Clip): void {
    this.busy.set(clip.id);
    this.service.downloadUrl(clip.id).subscribe({
      next: (url) => {
        this.busy.set(null);
        // O storage responde com Content-Disposition: attachment.
        this.document.location.assign(url);
      },
      error: (failure: unknown) => this.fail(failure),
    });
  }

  private act(clip: Clip, action: Observable<void>, done: string): void {
    this.busy.set(clip.id);
    action.subscribe({
      next: () => {
        this.busy.set(null);
        this.feedback.say(done);
        this.refresh();
      },
      error: (failure: unknown) => {
        this.fail(failure);
        this.refresh();
      },
    });
  }

  private fail(failure: unknown): void {
    this.busy.set(null);
    this.feedback.fail(failure);
  }

  private refresh(): void {
    this.reload();
    this.pending.reload();
  }

  private onVods(vods: VodRow[]): void {
    const before = this.clipTotal();
    this.vods.set(vods);

    // Saiu clipe novo enquanto a tela estava aberta: a lista se atualiza.
    if (before !== null && this.clipTotal() !== before) {
      this.refresh();
    }
  }

  private clipTotal(): number | null {
    return this.vods().length === 0 ? null : this.vods().reduce((sum, row) => sum + (row.progress?.clipsReady ?? 0), 0);
  }

  private fetch(): void {
    const page = this.nextPage;
    this.loadingClips?.unsubscribe();
    this.loading.set(true);
    this.loadingClips = this.service
      .list(page, PAGE_SIZE, FILTERS[this.filter()])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          const known = page === 1 ? [] : (this.clips() ?? []);
          const ids = new Set(known.map((c) => c.id));
          this.clips.set([...known, ...result.items.filter((c) => !ids.has(c.id))]);
          this.total.set(result.totalCount);
          this.error.set(null);
          this.loading.set(false);
          this.nextPage = page + 1;
        },
        error: (failure: unknown) => {
          this.error.set(ApiError.from(failure));
          this.loading.set(false);
        },
      });
  }
}
