import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Clip, Channel, UploadJob } from '../../models/models';
import { interval, of, Subscription } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { MOCK_CHANNELS, MOCK_CLIPS } from '../../services/mock-data';

@Component({
  selector: 'app-clips',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Clips</h1>
          <p class="page-subtitle">AI-curated moments, ranked by virality score</p>
        </div>
        <a routerLink="/upload" class="btn btn-primary">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <path d="M5 12h14"/><path d="M12 5v14"/>
          </svg>
          New project
        </a>
      </div>

      <!-- Filters -->
      <div class="filters">
        <div class="pill-tabs">
          <button class="pill" *ngFor="let s of statuses" [class.active]="filterStatus === s.value"
            (click)="filterStatus = s.value; applyFilter()">{{ s.label }}</button>
        </div>
        <select class="form-control filter-select" [(ngModel)]="filterChannel" (change)="applyFilter()">
          <option value="">All channels</option>
          <option *ngFor="let ch of channels" [value]="ch.id">{{ ch.name }}</option>
        </select>
      </div>

      <div *ngIf="loading" class="loading-state"><span class="spinner"></span> Loading clips…</div>

      <div *ngIf="!loading && filtered.length === 0" class="card empty-card">
        <div class="empty-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/>
            <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>
          </svg>
        </div>
        <p>No clips found. <a routerLink="/upload">Create your first clip →</a></p>
      </div>

      <div class="clips-grid" *ngIf="!loading && filtered.length > 0">
        <div class="clip-card" *ngFor="let clip of filtered">
          <div class="clip-thumb">
            <img [src]="clip.thumbnailUrl || 'https://picsum.photos/seed/' + clip.id + '/405/720'" [alt]="clip.title" loading="lazy" />
            <div class="thumb-gradient"></div>

            <span class="score-badge" [ngClass]="scoreClass(clip.id)">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
              </svg>
              {{ viralityScore(clip.id) }}
            </span>

            <div class="clip-duration">{{ formatDuration(clip.durationSeconds) }}</div>

            <div class="play-overlay">
              <span class="play-circle">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M8 5.5v13l10.5-6.5L8 5.5z"/></svg>
              </span>
            </div>
          </div>

          <div class="clip-body">
            <div class="clip-status-row">
              <span class="badge" [ngClass]="statusBadge(clip.status)">{{ clip.status }}</span>
              <span class="clip-date">{{ clip.createdAt | date:'MMM d' }}</span>
            </div>
            <div class="clip-title" [title]="clip.title">{{ clip.title }}</div>
            <div class="clip-meta">{{ channelName(clip.channelId) }}</div>
            <div class="clip-tags" *ngIf="clip.tags">
              <span class="tag" *ngFor="let tag of clip.tags.split(',').slice(0, 3)">#{{ tag.trim() }}</span>
            </div>

            <!-- Upload progress -->
            <div class="upload-progress" *ngIf="getJob(clip.id) as job">
              <div class="progress-bar"><div class="progress-bar-fill" [style.width.%]="job.progressPercent"></div></div>
              <div class="progress-msg">{{ job.progressMessage }} ({{ job.progressPercent }}%)</div>
            </div>

            <div class="clip-actions">
              <button *ngIf="clip.status === 'Ready'" class="btn btn-primary btn-sm action-main" (click)="openPublishModal(clip)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>
                </svg>
                Publish
              </button>
              <a *ngIf="clip.externalVideoUrl" [href]="clip.externalVideoUrl" target="_blank" class="btn btn-secondary btn-sm action-main">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                </svg>
                View post
              </a>
              <span *ngIf="clip.status === 'Processing'" class="processing-note">
                <span class="spinner" style="width:13px;height:13px"></span> Processing…
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Publish Modal -->
      <div class="modal-overlay" *ngIf="publishModal" (click)="closeModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Publish clip</h2>
            <button class="close-btn" (click)="closeModal()">✕</button>
          </div>
          <div class="modal-body" *ngIf="selectedClip">
            <div class="form-group">
              <label>Title</label>
              <input class="form-control" [(ngModel)]="publishTitle" />
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea class="form-control" [(ngModel)]="publishDesc" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label>Tags (comma-separated)</label>
              <input class="form-control" [(ngModel)]="publishTags" />
            </div>
            <div class="form-group">
              <label>Target channel</label>
              <select class="form-control" [(ngModel)]="publishChannelId">
                <option value="">Select channel…</option>
                <option *ngFor="let ch of channels" [value]="ch.id">{{ ch.name }} ({{ ch.platform }})</option>
              </select>
            </div>
            <div *ngIf="publishError" class="alert alert-error">{{ publishError }}</div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
            <button class="btn btn-primary" (click)="publishClip()" [disabled]="publishing || !publishChannelId">
              <span *ngIf="publishing" class="spinner" style="width:14px;height:14px"></span>
              {{ publishing ? 'Publishing…' : 'Publish now' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters { display: flex; gap: 0.75rem; margin-bottom: 1.75rem; flex-wrap: wrap; align-items: center; }
    .filter-select { max-width: 190px; margin-left: auto; }

    .clips-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 1.25rem; }

    .clip-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      transition: var(--transition);
      display: flex;
      flex-direction: column;
    }
    .clip-card:hover {
      border-color: var(--border-strong);
      transform: translateY(-3px);
      box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);
    }

    .clip-thumb { position: relative; aspect-ratio: 9 / 16; overflow: hidden; background: var(--bg-elevated); }
    .clip-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.35s ease; }
    .clip-card:hover .clip-thumb img { transform: scale(1.04); }
    .thumb-gradient {
      position: absolute; inset: 0;
      background: linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 30%, transparent 65%, rgba(0,0,0,0.55) 100%);
      pointer-events: none;
    }

    .score-badge { position: absolute; top: 9px; left: 9px; }

    .clip-duration {
      position: absolute; bottom: 9px; right: 9px;
      background: rgba(5, 3, 10, 0.75); backdrop-filter: blur(4px);
      color: #fff; font-size: 0.72rem; padding: 3px 8px;
      border-radius: 6px; font-weight: 700;
    }

    .play-overlay {
      position: absolute; inset: 0;
      display: flex; align-items: center; justify-content: center;
      opacity: 0; transition: var(--transition);
      background: rgba(5, 3, 10, 0.25);
    }
    .clip-card:hover .play-overlay { opacity: 1; }
    .play-circle {
      width: 48px; height: 48px; border-radius: 50%;
      background: var(--grad);
      display: flex; align-items: center; justify-content: center;
      box-shadow: var(--glow);
      padding-left: 3px;
    }

    .clip-body { padding: 0.9rem 1rem 1rem; display: flex; flex-direction: column; flex: 1; }
    .clip-status-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.55rem; }
    .clip-date { font-size: 0.72rem; color: var(--text-dim); }
    .clip-title {
      font-weight: 600; font-size: 0.87rem; line-height: 1.4; margin-bottom: 0.35rem;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .clip-meta { font-size: 0.74rem; color: var(--text-dim); margin-bottom: 0.6rem; }
    .clip-tags { display: flex; gap: 0.3rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
    .tag {
      background: rgba(139, 92, 246, 0.1); color: var(--primary-soft);
      font-size: 0.7rem; font-weight: 600; padding: 2px 8px; border-radius: 999px;
    }

    .upload-progress { margin-bottom: 0.75rem; }
    .progress-msg { font-size: 0.72rem; color: var(--text-muted); margin-top: 4px; }

    .clip-actions { display: flex; gap: 0.5rem; align-items: center; margin-top: auto; }
    .action-main { flex: 1; }
    .processing-note {
      display: flex; align-items: center; gap: 0.4rem;
      color: var(--text-muted); font-size: 0.78rem;
    }
  `]
})
export class ClipsComponent implements OnInit {
  private api = inject(ApiService);
  clips: Clip[] = [];
  filtered: Clip[] = [];
  channels: Channel[] = [];
  jobs = new Map<string, UploadJob>();
  loading = true;
  filterStatus = '';
  filterChannel = '';

  statuses = [
    { value: '', label: 'All' },
    { value: 'Ready', label: 'Ready' },
    { value: 'Processing', label: 'Processing' },
    { value: 'Published', label: 'Published' },
    { value: 'Failed', label: 'Failed' },
  ];

  publishModal = false;
  selectedClip: Clip | null = null;
  publishTitle = '';
  publishDesc = '';
  publishTags = '';
  publishChannelId = '';
  publishing = false;
  publishError = '';

  private pollSub?: Subscription;

  ngOnInit() {
    this.api.getChannels().subscribe({
      next: ch => this.channels = ch,
      error: () => this.channels = MOCK_CHANNELS
    });
    this.loadClips();
    this.pollSub = interval(4000).pipe(
      switchMap(() => this.api.getClips(this.filterChannel || undefined, this.filterStatus || undefined).pipe(
        catchError(() => of(this.clips))
      ))
    ).subscribe(clips => { this.clips = clips; this.applyFilter(); });
  }

  ngOnDestroy() { this.pollSub?.unsubscribe(); }

  loadClips() {
    this.loading = true;
    this.api.getClips().subscribe({
      next: c => { this.clips = c; this.applyFilter(); this.loading = false; },
      error: () => { this.clips = MOCK_CLIPS; this.applyFilter(); this.loading = false; }
    });
  }

  applyFilter() {
    this.filtered = this.clips.filter(c => {
      if (this.filterStatus && c.status !== this.filterStatus) return false;
      if (this.filterChannel && c.channelId !== this.filterChannel) return false;
      return true;
    });
  }

  channelName(id: string): string {
    return this.channels.find(c => c.id === id)?.name ?? 'Unknown channel';
  }

  getJob(clipId: string): UploadJob | undefined {
    return this.jobs.get(clipId);
  }

  statusBadge(status: string): string {
    return { Published: 'badge-success', Ready: 'badge-info', Processing: 'badge-warning', Failed: 'badge-danger', Pending: 'badge-muted' }[status] ?? 'badge-muted';
  }

  // Deterministic mock "virality score" derived from the clip id
  viralityScore(id: string): number {
    let h = 0;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return 62 + (h % 38);
  }

  scoreClass(id: string): string {
    const s = this.viralityScore(id);
    return s >= 90 ? 'score-hot' : s >= 76 ? 'score-good' : 'score-ok';
  }

  formatDuration(s: number): string {
    const m = Math.floor(s / 60), sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  openPublishModal(clip: Clip) {
    this.selectedClip = clip;
    this.publishTitle = clip.title;
    this.publishDesc = clip.description ?? '';
    this.publishTags = clip.tags ?? '';
    this.publishChannelId = clip.channelId;
    this.publishError = '';
    this.publishModal = true;
  }

  closeModal() { this.publishModal = false; this.selectedClip = null; }

  publishClip() {
    if (!this.selectedClip || !this.publishChannelId) return;
    const clipId = this.selectedClip.id;
    this.publishing = true;
    this.publishError = '';
    this.api.publishClip(clipId, {
      clipId,
      channelId: this.publishChannelId,
      title: this.publishTitle,
      description: this.publishDesc,
      tags: this.publishTags
    }).subscribe({
      next: job => {
        this.jobs.set(clipId, job);
        this.publishing = false;
        this.closeModal();
        this.pollJob(clipId, job.id);
      },
      error: e => {
        this.publishError = e?.error?.message || 'Failed to publish.';
        this.publishing = false;
      }
    });
  }

  private pollJob(clipId: string, jobId: string) {
    const sub = interval(2000).pipe(switchMap(() => this.api.getJobStatus(jobId))).subscribe(job => {
      this.jobs.set(clipId, job);
      if (job.status === 'Published' || job.status === 'Failed') {
        sub.unsubscribe();
        this.loadClips();
      }
    });
  }
}
