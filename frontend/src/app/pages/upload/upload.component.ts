import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Channel } from '../../models/models';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">New Upload</h1>
          <p class="page-subtitle">Add a clip from a video URL to publish across platforms</p>
        </div>
      </div>

      <div class="upload-layout">
        <div class="upload-form card">
          <h2 class="form-title">Clip Details</h2>

          <div *ngIf="error" class="alert alert-error">{{ error }}</div>
          <div *ngIf="success" class="alert alert-success">{{ success }}</div>

          <div class="form-group">
            <label>Target Channel *</label>
            <select class="form-control" [(ngModel)]="form.channelId" required>
              <option value="">Select a channel...</option>
              <option *ngFor="let ch of channels" [value]="ch.id">
                {{ platformEmoji(ch.platform) }} {{ ch.name }} ({{ ch.platform }})
              </option>
            </select>
            <span class="hint" *ngIf="channels.length === 0">
              No channels connected. <a href="/channels">Connect one first →</a>
            </span>
          </div>

          <div class="form-group">
            <label>Source Video URL *</label>
            <input class="form-control" type="url" [(ngModel)]="form.sourceVideoUrl"
              placeholder="https://youtube.com/watch?v=... or https://twitch.tv/..." />
            <span class="hint">YouTube, Twitch, Kick or direct video link</span>
          </div>

          <div class="form-group">
            <label>Clip Title *</label>
            <input class="form-control" type="text" [(ngModel)]="form.title"
              placeholder="Epic moment - Top 5 highlights" maxlength="100" />
            <span class="hint">{{ form.title.length }}/100 characters</span>
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea class="form-control" [(ngModel)]="form.description" rows="4"
              placeholder="Describe your clip... (used for all platforms)"></textarea>
          </div>

          <div class="form-group">
            <label>Tags</label>
            <input class="form-control" type="text" [(ngModel)]="form.tags"
              placeholder="gaming, highlights, clip (comma-separated)" />
          </div>

          <div class="form-group">
            <label>Duration (seconds) *</label>
            <input class="form-control" type="number" [(ngModel)]="form.durationSeconds"
              min="5" max="600" placeholder="e.g. 60" />
            <span class="hint">Max 60s for TikTok/Reels • Max 60s for YouTube Shorts</span>
          </div>

          <div class="form-actions">
            <button class="btn btn-secondary" type="button" (click)="reset()">Reset</button>
            <button class="btn btn-primary" type="button" (click)="submit()"
              [disabled]="loading || !isValid()">
              <span *ngIf="loading" class="spinner" style="width:14px;height:14px"></span>
              {{ loading ? 'Creating...' : '🎬 Create Clip' }}
            </button>
          </div>
        </div>

        <!-- Info sidebar -->
        <div class="info-sidebar">
          <div class="card info-card">
            <h3>📋 How it works</h3>
            <ol class="how-list">
              <li>Paste a video URL from any supported platform</li>
              <li>Fill in the title, description and tags</li>
              <li>ClipFlow processes the clip automatically</li>
              <li>Go to <strong>Clips</strong> and publish to any connected channel</li>
            </ol>
          </div>

          <div class="card info-card">
            <h3>📐 Platform Limits</h3>
            <div class="limit-row">
              <span>▶️ YouTube Shorts</span>
              <span class="badge badge-info">≤ 60s</span>
            </div>
            <div class="limit-row">
              <span>🎵 TikTok</span>
              <span class="badge badge-info">15s – 10min</span>
            </div>
            <div class="limit-row">
              <span>📸 Instagram Reels</span>
              <span class="badge badge-info">≤ 90s</span>
            </div>
          </div>

          <div class="card info-card">
            <h3>🔗 Supported Sources</h3>
            <ul class="source-list">
              <li>▶️ YouTube videos & VODs</li>
              <li>🟣 Twitch VODs & clips</li>
              <li>🟢 Kick streams</li>
              <li>🎥 Direct MP4 URLs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1100px; }
    .page-header { margin-bottom: 2rem; }
    .page-title { font-size: 1.75rem; font-weight: 700; }
    .page-subtitle { color: var(--text-muted); margin-top: 0.25rem; }
    .form-title { font-size: 1rem; font-weight: 600; margin-bottom: 1.5rem; }
    .hint { font-size: 0.75rem; color: var(--text-dim); margin-top: 2px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }

    .upload-layout { display: grid; grid-template-columns: 1fr 300px; gap: 1.5rem; align-items: start; }
    @media (max-width: 768px) { .upload-layout { grid-template-columns: 1fr; } }

    .info-sidebar { display: flex; flex-direction: column; gap: 1rem; }
    .info-card h3 { font-size: 0.875rem; font-weight: 600; margin-bottom: 0.75rem; }
    .how-list { list-style: decimal; padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.8rem; color: var(--text-muted); line-height: 1.5; }
    .how-list strong { color: var(--text); }
    .limit-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; padding: 0.4rem 0; border-bottom: 1px solid var(--border); }
    .limit-row:last-child { border: none; }
    .source-list { list-style: none; display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.8rem; color: var(--text-muted); }
  `]
})
export class UploadComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  channels: Channel[] = [];
  loading = false;
  error = '';
  success = '';

  form = {
    channelId: '',
    sourceVideoUrl: '',
    title: '',
    description: '',
    tags: '',
    durationSeconds: 60
  };

  platformEmoji(p: string): string {
    return { YouTube: '▶️', TikTok: '🎵', Instagram: '📸' }[p] ?? '📺';
  }

  ngOnInit() {
    this.api.getChannels().subscribe(ch => this.channels = ch);
  }

  isValid(): boolean {
    return !!(this.form.channelId && this.form.sourceVideoUrl && this.form.title && this.form.durationSeconds > 0);
  }

  submit() {
    if (!this.isValid()) return;
    this.loading = true;
    this.error = '';
    this.api.createClip({
      channelId: this.form.channelId,
      title: this.form.title,
      description: this.form.description || undefined,
      tags: this.form.tags || undefined,
      sourceVideoUrl: this.form.sourceVideoUrl,
      durationSeconds: this.form.durationSeconds
    }).subscribe({
      next: clip => {
        this.loading = false;
        this.success = `✅ Clip "${clip.title}" created! It will be ready to publish in a few seconds.`;
        setTimeout(() => this.router.navigate(['/clips']), 2500);
      },
      error: e => {
        this.error = e?.error?.message || 'Failed to create clip.';
        this.loading = false;
      }
    });
  }

  reset() {
    this.form = { channelId: '', sourceVideoUrl: '', title: '', description: '', tags: '', durationSeconds: 60 };
    this.error = '';
    this.success = '';
  }
}
