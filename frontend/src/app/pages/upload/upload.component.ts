import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Channel } from '../../models/models';
import { MOCK_CHANNELS } from '../../services/mock-data';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">New project</h1>
          <p class="page-subtitle">Paste a link, tune the AI settings and get clips ready to publish</p>
        </div>
      </div>

      <div class="upload-layout">
        <div class="upload-main">
          <div *ngIf="error" class="alert alert-error">{{ error }}</div>
          <div *ngIf="success" class="alert alert-success">{{ success }}</div>

          <!-- Source -->
          <div class="card form-card">
            <div class="card-step"><span class="step-num">1</span> Source video</div>

            <div class="form-group">
              <label>Video URL *</label>
              <div class="url-input-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
                <input class="url-input" type="url" [(ngModel)]="form.sourceVideoUrl"
                  placeholder="https://youtube.com/watch?v=… or twitch.tv/…" />
              </div>
              <span class="hint">YouTube, Twitch, Kick or direct video link</span>
            </div>

            <div class="dropzone">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 13v8"/><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="m8 17 4-4 4 4"/>
              </svg>
              <span>or drag & drop a video file <span class="soon-tag">soon</span></span>
            </div>
          </div>

          <!-- AI settings (visual mock) -->
          <div class="card form-card">
            <div class="card-step"><span class="step-num">2</span> AI clipping settings</div>

            <div class="setting-row">
              <label class="setting-label">Aspect ratio</label>
              <div class="chip-row">
                <button type="button" class="chip" *ngFor="let ar of aspectRatios"
                  [class.active]="aspectRatio === ar.value" (click)="aspectRatio = ar.value">
                  <span class="ar-icon" [ngClass]="'ar-' + ar.value">▮</span> {{ ar.label }}
                </button>
              </div>
            </div>

            <div class="setting-row">
              <label class="setting-label">Clip duration *</label>
              <div class="chip-row">
                <button type="button" class="chip" *ngFor="let d of durationPresets"
                  [class.active]="form.durationSeconds === d.value" (click)="form.durationSeconds = d.value">
                  {{ d.label }}
                </button>
                <input class="form-control duration-input" type="number" [(ngModel)]="form.durationSeconds" min="5" max="600" />
                <span class="hint" style="align-self:center">seconds</span>
              </div>
            </div>

            <div class="divider"></div>

            <div class="toggle-list">
              <label class="toggle-row" *ngFor="let f of aiFeatures">
                <div class="toggle-info">
                  <span class="toggle-name">{{ f.name }} <span class="pro-tag" *ngIf="f.pro">PRO</span></span>
                  <span class="toggle-desc">{{ f.desc }}</span>
                </div>
                <span class="switch">
                  <input type="checkbox" [(ngModel)]="f.enabled" [ngModelOptions]="{standalone: true}" />
                  <span class="track"></span>
                </span>
              </label>
            </div>
          </div>

          <!-- Details -->
          <div class="card form-card">
            <div class="card-step"><span class="step-num">3</span> Details & destination</div>

            <div class="form-group">
              <label>Target channel *</label>
              <select class="form-control" [(ngModel)]="form.channelId" required>
                <option value="">Select a channel…</option>
                <option *ngFor="let ch of channels" [value]="ch.id">
                  {{ ch.name }} — {{ ch.platform }}
                </option>
              </select>
              <span class="hint" *ngIf="channels.length === 0">
                No channels connected. <a href="/channels">Connect one first →</a>
              </span>
            </div>

            <div class="form-group">
              <label>Clip title *</label>
              <input class="form-control" type="text" [(ngModel)]="form.title"
                placeholder="Epic moment — Top 5 highlights" maxlength="100" />
              <span class="hint">{{ form.title.length }}/100 characters</span>
            </div>

            <div class="form-group">
              <label>Description</label>
              <textarea class="form-control" [(ngModel)]="form.description" rows="4"
                placeholder="Describe your clip… (used for all platforms)"></textarea>
            </div>

            <div class="form-group">
              <label>Tags</label>
              <input class="form-control" type="text" [(ngModel)]="form.tags"
                placeholder="gaming, highlights, clip (comma-separated)" />
            </div>

            <div class="form-actions">
              <button class="btn btn-secondary" type="button" (click)="reset()">Reset</button>
              <button class="btn btn-primary btn-lg" type="button" (click)="submit()"
                [disabled]="loading || !isValid()">
                <span *ngIf="loading" class="spinner" style="width:14px;height:14px"></span>
                <svg *ngIf="!loading" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9.9 2.5 11 6.9l4.4 1.1L11 9.1 9.9 13.5 8.8 9.1 4.4 8 8.8 6.9 9.9 2.5zM18 11l.8 2.7 2.7.8-2.7.8L18 18l-.8-2.7-2.7-.8 2.7-.8L18 11zM7 15l.9 3.1 3.1.9-3.1.9L7 23l-.9-3.1L3 19l3.1-.9L7 15z"/>
                </svg>
                {{ loading ? 'Creating…' : 'Get clips' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Info sidebar -->
        <div class="info-sidebar">
          <div class="card info-card">
            <h3>How it works</h3>
            <ol class="how-list">
              <li><span class="how-num">1</span> Paste a video URL from any supported platform</li>
              <li><span class="how-num">2</span> Pick the format and AI features</li>
              <li><span class="how-num">3</span> ClipFlow finds the best moments automatically</li>
              <li><span class="how-num">4</span> Review in <strong>Clips</strong> and publish everywhere</li>
            </ol>
          </div>

          <div class="card info-card">
            <h3>Platform limits</h3>
            <div class="limit-row">
              <span class="limit-name"><span class="dot dot-yt"></span> YouTube Shorts</span>
              <span class="badge badge-info">≤ 60s</span>
            </div>
            <div class="limit-row">
              <span class="limit-name"><span class="dot dot-tt"></span> TikTok</span>
              <span class="badge badge-info">15s – 10min</span>
            </div>
            <div class="limit-row">
              <span class="limit-name"><span class="dot dot-ig"></span> Instagram Reels</span>
              <span class="badge badge-info">≤ 90s</span>
            </div>
          </div>

          <div class="card info-card credits-note">
            <h3>Credits</h3>
            <p class="credits-text">Each processed minute of source video uses <strong>1 credit</strong>. You have <strong>87 credits</strong> left this month.</p>
            <div class="progress-bar"><div class="progress-bar-fill" style="width:87%"></div></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .upload-layout { display: grid; grid-template-columns: 1fr 300px; gap: 1.5rem; align-items: start; }
    @media (max-width: 860px) { .upload-layout { grid-template-columns: 1fr; } }

    .upload-main { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-card { padding: 1.5rem 1.6rem; }

    .card-step {
      display: flex; align-items: center; gap: 0.6rem;
      font-size: 0.95rem; font-weight: 700; margin-bottom: 1.25rem;
    }
    .step-num {
      width: 24px; height: 24px; border-radius: 8px;
      background: var(--grad); color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 800;
      box-shadow: var(--glow-sm);
    }

    .url-input-wrap {
      display: flex; align-items: center; gap: 0.6rem;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 0 0.9rem;
      color: var(--text-dim);
      transition: var(--transition);
    }
    .url-input-wrap:focus-within { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.18); }
    .url-input {
      flex: 1; background: transparent; border: none; outline: none;
      color: var(--text); font-family: inherit; font-size: 0.875rem;
      padding: 0.68rem 0; min-width: 0;
    }
    .url-input::placeholder { color: var(--text-dim); }

    .dropzone {
      display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
      padding: 1.4rem; margin-top: 0.25rem;
      border: 1.5px dashed var(--border-strong);
      border-radius: var(--radius-sm);
      color: var(--text-dim); font-size: 0.8rem;
      transition: var(--transition);
    }
    .dropzone:hover { border-color: var(--primary); color: var(--text-muted); }
    .soon-tag {
      font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
      background: var(--bg-elevated); border: 1px solid var(--border);
      padding: 1px 6px; border-radius: 999px; margin-left: 4px;
    }

    .setting-row { margin-bottom: 1.1rem; }
    .setting-label { display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.55rem; }
    .chip-row { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .ar-icon { font-size: 0.7rem; line-height: 1; }
    .ar-916 { transform: scaleX(0.6); display: inline-block; }
    .ar-11 { transform: scale(1, 0.85); display: inline-block; }
    .ar-169 { transform: scale(1.4, 0.6); display: inline-block; }
    .duration-input { width: 84px; padding: 0.45rem 0.6rem; }

    .toggle-list { display: flex; flex-direction: column; }
    .toggle-row {
      display: flex; align-items: center; justify-content: space-between; gap: 1rem;
      padding: 0.65rem 0; cursor: pointer;
    }
    .toggle-info { display: flex; flex-direction: column; gap: 1px; }
    .toggle-name { font-size: 0.85rem; font-weight: 600; display: flex; align-items: center; gap: 0.4rem; }
    .toggle-desc { font-size: 0.74rem; color: var(--text-dim); }
    .pro-tag {
      font-size: 0.58rem; font-weight: 800; letter-spacing: 0.08em;
      background: var(--grad); color: #fff;
      padding: 1px 6px; border-radius: 999px;
    }

    .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }

    .info-sidebar { display: flex; flex-direction: column; gap: 1rem; position: sticky; top: 2rem; }
    .info-card { padding: 1.3rem 1.4rem; }
    .info-card h3 {
      font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--text-dim); margin-bottom: 0.9rem;
    }

    .how-list { list-style: none; display: flex; flex-direction: column; gap: 0.7rem; font-size: 0.8rem; color: var(--text-muted); line-height: 1.5; }
    .how-list li { display: flex; gap: 0.6rem; align-items: flex-start; }
    .how-num {
      width: 18px; height: 18px; border-radius: 6px; flex-shrink: 0;
      background: rgba(139, 92, 246, 0.14); color: var(--primary-soft);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.65rem; font-weight: 800; margin-top: 1px;
    }
    .how-list strong { color: var(--text); }

    .limit-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; padding: 0.5rem 0; border-bottom: 1px solid var(--border); }
    .limit-row:last-child { border: none; padding-bottom: 0; }
    .limit-name { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); }
    .dot { width: 8px; height: 8px; border-radius: 3px; display: inline-block; }
    .dot-yt { background: #FF0000; }
    .dot-tt { background: #25F4EE; }
    .dot-ig { background: #E1306C; }

    .credits-note .credits-text { font-size: 0.78rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 0.75rem; }
    .credits-note strong { color: var(--text); }
  `]
})
export class UploadComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  channels: Channel[] = [];
  loading = false;
  error = '';
  success = '';

  aspectRatio = '916';
  aspectRatios = [
    { value: '916', label: '9:16 Vertical' },
    { value: '11', label: '1:1 Square' },
    { value: '169', label: '16:9 Wide' },
  ];

  durationPresets = [
    { value: 30, label: '< 30s' },
    { value: 60, label: '30–60s' },
    { value: 90, label: '60–90s' },
  ];

  aiFeatures = [
    { name: 'AI captions', desc: 'Animated word-by-word subtitles', enabled: true, pro: false },
    { name: 'Hook titles', desc: 'AI-generated attention-grabbing headlines', enabled: true, pro: false },
    { name: 'Auto emoji', desc: 'Relevant emojis added to captions', enabled: false, pro: false },
    { name: 'Auto b-roll', desc: 'Context-aware b-roll footage', enabled: false, pro: true },
  ];

  form = {
    channelId: '',
    sourceVideoUrl: '',
    title: '',
    description: '',
    tags: '',
    durationSeconds: 60
  };

  ngOnInit() {
    this.api.getChannels().subscribe({
      next: ch => this.channels = ch,
      error: () => this.channels = MOCK_CHANNELS
    });
    const url = this.route.snapshot.queryParamMap.get('url');
    if (url) this.form.sourceVideoUrl = url;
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
        this.success = `Clip "${clip.title}" created! It will be ready to publish in a few seconds.`;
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
