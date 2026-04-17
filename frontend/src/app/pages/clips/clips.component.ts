import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Clip, Channel, UploadJob } from '../../models/models';
import { interval, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-clips',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Clips</h1>
          <p class="page-subtitle">Manage and publish your video clips</p>
        </div>
        <a routerLink="/upload" class="btn btn-primary">⬆️ New Upload</a>
      </div>

      <!-- Filters -->
      <div class="filters">
        <select class="form-control filter-select" [(ngModel)]="filterStatus" (change)="applyFilter()">
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Ready">Ready</option>
          <option value="Published">Published</option>
          <option value="Failed">Failed</option>
        </select>
        <select class="form-control filter-select" [(ngModel)]="filterChannel" (change)="applyFilter()">
          <option value="">All channels</option>
          <option *ngFor="let ch of channels" [value]="ch.id">{{ ch.name }}</option>
        </select>
      </div>

      <div *ngIf="loading" class="loading-state"><span class="spinner"></span> Loading clips...</div>

      <div *ngIf="!loading && filtered.length === 0" class="card empty-card">
        <div class="empty-icon">🎬</div>
        <p>No clips found. <a routerLink="/upload">Upload your first clip →</a></p>
      </div>

      <div class="clips-grid" *ngIf="!loading && filtered.length > 0">
        <div class="clip-card card" *ngFor="let clip of filtered">
          <div class="clip-thumb">
            <img [src]="clip.thumbnailUrl || 'https://picsum.photos/seed/default/320/180'" [alt]="clip.title" loading="lazy" />
            <div class="clip-duration">{{ formatDuration(clip.durationSeconds) }}</div>
            <div class="clip-status-overlay">
              <span class="badge" [ngClass]="statusBadge(clip.status)">{{ clip.status }}</span>
            </div>
          </div>
          <div class="clip-body">
            <div class="clip-title">{{ clip.title }}</div>
            <div class="clip-meta">
              <span>{{ channelName(clip.channelId) }}</span>
              <span>{{ clip.createdAt | date:'mediumDate' }}</span>
            </div>
            <div class="clip-tags" *ngIf="clip.tags">
              <span class="tag" *ngFor="let tag of clip.tags.split(',').slice(0,3)">{{ tag.trim() }}</span>
            </div>

            <!-- Upload progress -->
            <div class="upload-progress" *ngIf="getJob(clip.id) as job">
              <div class="progress-bar"><div class="progress-bar-fill" [style.width.%]="job.progressPercent"></div></div>
              <div class="progress-msg">{{ job.progressMessage }} ({{ job.progressPercent }}%)</div>
            </div>

            <div class="clip-actions">
              <a *ngIf="clip.externalVideoUrl" [href]="clip.externalVideoUrl" target="_blank" class="btn btn-secondary btn-sm">
                🔗 View
              </a>
              <button *ngIf="clip.status === 'Ready'" class="btn btn-primary btn-sm" (click)="openPublishModal(clip)">
                📤 Publish
              </button>
              <span *ngIf="clip.status === 'Processing'" class="text-muted" style="font-size:0.8rem;display:flex;align-items:center;gap:0.4rem">
                <span class="spinner" style="width:14px;height:14px"></span> Processing...
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Publish Modal -->
      <div class="modal-overlay" *ngIf="publishModal" (click)="closeModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Publish Clip</h2>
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
              <label>Target Channel</label>
              <select class="form-control" [(ngModel)]="publishChannelId">
                <option value="">Select channel...</option>
                <option *ngFor="let ch of channels" [value]="ch.id">{{ ch.name }} ({{ ch.platform }})</option>
              </select>
            </div>
            <div *ngIf="publishError" class="alert alert-error">{{ publishError }}</div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
            <button class="btn btn-primary" (click)="publishClip()" [disabled]="publishing || !publishChannelId">
              <span *ngIf="publishing" class="spinner" style="width:14px;height:14px"></span>
              {{ publishing ? 'Publishing...' : '📤 Publish Now' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1200px; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    .page-title { font-size: 1.75rem; font-weight: 700; }
    .page-subtitle { color: var(--text-muted); margin-top: 0.25rem; }
    .loading-state { display: flex; align-items: center; gap: 0.75rem; color: var(--text-muted); padding: 2rem 0; }
    .filters { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .filter-select { max-width: 200px; }

    .empty-card { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 3rem; text-align: center; color: var(--text-muted); }
    .empty-icon { font-size: 3rem; }

    .clips-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem; }
    .clip-card { padding: 0; overflow: hidden; }
    .clip-thumb { position: relative; aspect-ratio: 16/9; overflow: hidden; }
    .clip-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .clip-duration { position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.75); color: #fff; font-size: 0.75rem; padding: 2px 6px; border-radius: 4px; font-weight: 600; }
    .clip-status-overlay { position: absolute; top: 8px; left: 8px; }

    .clip-body { padding: 1rem; }
    .clip-title { font-weight: 600; font-size: 0.9rem; margin-bottom: 0.4rem; line-height: 1.4; }
    .clip-meta { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-dim); margin-bottom: 0.5rem; }
    .clip-tags { display: flex; gap: 0.3rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
    .tag { background: rgba(99,102,241,0.12); color: var(--primary-light); font-size: 0.72rem; padding: 1px 7px; border-radius: 4px; }

    .upload-progress { margin-bottom: 0.75rem; }
    .progress-msg { font-size: 0.75rem; color: var(--text-muted); margin-top: 4px; }

    .clip-actions { display: flex; gap: 0.5rem; align-items: center; }

    /* Modal */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 1rem; }
    .modal { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); width: 100%; max-width: 520px; box-shadow: var(--shadow); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border); }
    .modal-header h2 { font-size: 1.1rem; }
    .close-btn { background: none; border: none; cursor: pointer; color: var(--text-muted); font-size: 1.1rem; }
    .modal-body { padding: 1.5rem; }
    .modal-footer { padding: 1rem 1.5rem; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 0.75rem; }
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
    this.api.getChannels().subscribe(ch => this.channels = ch);
    this.loadClips();
    this.pollSub = interval(4000).pipe(
      switchMap(() => this.api.getClips(this.filterChannel || undefined, this.filterStatus || undefined))
    ).subscribe(clips => { this.clips = clips; this.applyFilter(); });
  }

  ngOnDestroy() { this.pollSub?.unsubscribe(); }

  loadClips() {
    this.loading = true;
    this.api.getClips().subscribe({
      next: c => { this.clips = c; this.applyFilter(); this.loading = false; },
      error: () => this.loading = false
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
    this.publishing = true;
    this.publishError = '';
    this.api.publishClip(this.selectedClip.id, {
      clipId: this.selectedClip.id,
      channelId: this.publishChannelId,
      title: this.publishTitle,
      description: this.publishDesc,
      tags: this.publishTags
    }).subscribe({
      next: job => {
        this.jobs.set(this.selectedClip!.id, job);
        this.publishing = false;
        this.closeModal();
        this.pollJob(this.selectedClip!.id, job.id);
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
