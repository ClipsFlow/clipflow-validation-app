import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Channel } from '../../models/models';
import { MOCK_CHANNELS } from '../../services/mock-data';

@Component({
  selector: 'app-channels',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Channels</h1>
          <p class="page-subtitle">Connect your social accounts to publish clips in one click</p>
        </div>
      </div>

      <div *ngIf="error" class="alert alert-error">{{ error }}</div>
      <div *ngIf="successMsg" class="alert alert-success">{{ successMsg }}</div>

      <!-- Connected Channels -->
      <div class="section-title">Connected accounts</div>
      <div *ngIf="loading" class="loading-state"><span class="spinner"></span> Loading…</div>

      <div *ngIf="!loading">
        <div *ngIf="channels.length === 0" class="card empty-card">
          <div class="empty-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/>
              <circle cx="12" cy="12" r="2"/>
              <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/>
            </svg>
          </div>
          <p>No channels connected yet. Connect a platform below to start publishing.</p>
        </div>

        <div class="channels-list" *ngIf="channels.length > 0">
          <div class="channel-item card" *ngFor="let ch of channels">
            <span class="platform-tile" [ngClass]="'tile-' + ch.platform.toLowerCase()">
              <ng-container [ngSwitch]="ch.platform">
                <svg *ngSwitchCase="'YouTube'" width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M9.5 15.6V8.4l6.4 3.6-6.4 3.6z"/></svg>
                <svg *ngSwitchCase="'TikTok'" width="18" height="18" viewBox="0 0 24 24" fill="#fff">
                  <path d="M19.6 7.3a5 5 0 0 1-3.4-1.3 5 5 0 0 1-1.6-3.3h-3.2v13.7a2.9 2.9 0 1 1-2.1-2.8V10.3a6.2 6.2 0 1 0 5.3 6.1V9.9a8.2 8.2 0 0 0 5 1.7V7.3z"/>
                </svg>
                <svg *ngSwitchCase="'Instagram'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/>
                  <circle cx="17.3" cy="6.7" r="1.1" fill="#fff" stroke="none"/>
                </svg>
              </ng-container>
            </span>
            <div class="channel-details">
              <div class="channel-name">{{ ch.name }}</div>
              <div class="channel-meta">
                <span class="platform-tag">{{ ch.platform }}</span>
                <span class="channel-id">{{ ch.externalId }}</span>
              </div>
              <div class="channel-since">Connected {{ ch.connectedAt | date:'mediumDate' }}</div>
            </div>
            <span class="badge" [ngClass]="ch.status === 'Active' ? 'badge-success' : 'badge-warning'">
              {{ ch.status }}
            </span>
            <button class="btn btn-danger btn-sm" (click)="disconnect(ch)" [disabled]="disconnecting === ch.id">
              {{ disconnecting === ch.id ? '…' : 'Disconnect' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Connect New Platform -->
      <div class="section-title" style="margin-top:2.25rem">Connect a platform</div>
      <div class="connect-grid">
        <div class="connect-card" *ngFor="let p of platforms">
          <div class="connect-card-header">
            <span class="platform-tile lg" [ngClass]="'tile-' + p.key">
              <ng-container [ngSwitch]="p.key">
                <svg *ngSwitchCase="'youtube'" width="24" height="24" viewBox="0 0 24 24" fill="#fff"><path d="M9.5 15.6V8.4l6.4 3.6-6.4 3.6z"/></svg>
                <svg *ngSwitchCase="'tiktok'" width="22" height="22" viewBox="0 0 24 24" fill="#fff">
                  <path d="M19.6 7.3a5 5 0 0 1-3.4-1.3 5 5 0 0 1-1.6-3.3h-3.2v13.7a2.9 2.9 0 1 1-2.1-2.8V10.3a6.2 6.2 0 1 0 5.3 6.1V9.9a8.2 8.2 0 0 0 5 1.7V7.3z"/>
                </svg>
                <svg *ngSwitchCase="'instagram'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/>
                  <circle cx="17.3" cy="6.7" r="1.1" fill="#fff" stroke="none"/>
                </svg>
              </ng-container>
            </span>
            <div>
              <div class="connect-name">{{ p.name }}</div>
              <div class="connect-desc">{{ p.desc }}</div>
            </div>
          </div>
          <ul class="scope-list">
            <li *ngFor="let s of p.scopes">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 6 9 17l-5-5"/>
              </svg>
              {{ s }}
            </li>
          </ul>
          <button class="btn btn-primary connect-btn" (click)="connect(p.key)" [disabled]="connecting === p.key">
            <span *ngIf="connecting === p.key" class="spinner" style="width:14px;height:14px"></span>
            {{ connecting === p.key ? 'Redirecting…' : 'Connect ' + p.name }}
          </button>
        </div>
      </div>

      <!-- OAuth Info -->
      <div class="card oauth-info">
        <div class="oauth-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <div>
          <h3>Secure OAuth 2.0 authorization</h3>
          <p>ClipFlow uses the official OAuth 2.0 flow for each platform. Your credentials are <strong>never stored</strong> — only the access token returned by the platform is saved securely. You can revoke access at any time from your platform settings.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .channels-list { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
    .channel-item { display: flex; align-items: center; gap: 1rem; padding: 1.1rem 1.35rem; transition: var(--transition); }
    .channel-item:hover { border-color: var(--border-strong); }

    .platform-tile {
      width: 44px; height: 44px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .platform-tile.lg { width: 48px; height: 48px; border-radius: 14px; }
    .tile-youtube { background: #FF0000; box-shadow: 0 4px 16px rgba(255, 0, 0, 0.25); }
    .tile-tiktok { background: #0F0F0F; border: 1px solid #333; }
    .tile-tiktok svg { filter: drop-shadow(1.5px 0 0 #FE2C55) drop-shadow(-1.5px 0 0 #25F4EE); }
    .tile-instagram { background: linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888); box-shadow: 0 4px 16px rgba(220, 39, 67, 0.25); }

    .channel-details { flex: 1; }
    .channel-name { font-weight: 700; font-size: 0.92rem; }
    .channel-meta { display: flex; gap: 0.6rem; align-items: center; margin-top: 3px; }
    .platform-tag {
      font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
      background: rgba(139, 92, 246, 0.12); color: var(--primary-soft);
      padding: 1px 8px; border-radius: 999px;
    }
    .channel-id { font-size: 0.76rem; color: var(--text-dim); }
    .channel-since { font-size: 0.72rem; color: var(--text-dim); margin-top: 3px; }

    .connect-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
    .connect-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
      transition: var(--transition);
    }
    .connect-card:hover { border-color: var(--primary); transform: translateY(-2px); box-shadow: 0 10px 34px rgba(0, 0, 0, 0.4); }
    .connect-card-header { display: flex; align-items: center; gap: 0.9rem; }
    .connect-name { font-weight: 800; font-size: 1rem; }
    .connect-desc { font-size: 0.78rem; color: var(--text-muted); margin-top: 2px; }

    .scope-list { list-style: none; display: flex; flex-direction: column; gap: 0.45rem; }
    .scope-list li { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: var(--text-muted); }
    .scope-list svg { color: var(--success); flex-shrink: 0; }

    .connect-btn { width: 100%; }

    .oauth-info {
      margin-top: 1.75rem;
      display: flex; gap: 1rem; align-items: flex-start;
      background: rgba(139, 92, 246, 0.05);
      border-color: rgba(139, 92, 246, 0.18);
    }
    .oauth-icon {
      width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
      background: rgba(139, 92, 246, 0.14); color: var(--primary-soft);
      display: flex; align-items: center; justify-content: center;
    }
    .oauth-info h3 { font-size: 0.92rem; font-weight: 700; margin-bottom: 0.35rem; }
    .oauth-info p { font-size: 0.84rem; color: var(--text-muted); line-height: 1.65; }
    .oauth-info strong { color: var(--text); }
  `]
})
export class ChannelsComponent implements OnInit {
  private api = inject(ApiService);
  channels: Channel[] = [];
  loading = true;
  connecting: string | null = null;
  disconnecting: string | null = null;
  error = '';
  successMsg = '';

  platforms = [
    {
      key: 'youtube',
      name: 'YouTube',
      desc: 'Upload Shorts & regular videos',
      scopes: ['Upload videos', 'Manage channel', 'Read analytics']
    },
    {
      key: 'tiktok',
      name: 'TikTok',
      desc: 'Post clips as TikTok videos',
      scopes: ['User info (basic)', 'Video publish', 'Video upload']
    },
    {
      key: 'instagram',
      name: 'Instagram',
      desc: 'Post Reels to your profile',
      scopes: ['Basic profile access', 'Content publish']
    }
  ];

  ngOnInit() {
    this.loadChannels();
  }

  loadChannels() {
    this.loading = true;
    this.api.getChannels().subscribe({
      next: ch => { this.channels = ch; this.loading = false; },
      error: () => { this.channels = MOCK_CHANNELS; this.loading = false; }
    });
  }

  connect(platform: string) {
    this.connecting = platform;
    this.error = '';
    this.api.initOAuth(platform).subscribe({
      next: res => {
        // In a real app: window.location.href = res.authUrl;
        // For demo: simulate callback
        this.api.oauthCallback('demo_code_' + Date.now(), res.state, platform).subscribe({
          next: r => {
            this.successMsg = `${r.channel.name} connected successfully!`;
            this.connecting = null;
            this.loadChannels();
            setTimeout(() => this.successMsg = '', 4000);
          },
          error: e => {
            this.error = e?.error?.message || 'Failed to connect channel.';
            this.connecting = null;
          }
        });
      },
      error: e => {
        this.error = e?.error?.message || 'Failed to initiate OAuth.';
        this.connecting = null;
      }
    });
  }

  disconnect(ch: Channel) {
    if (!confirm(`Disconnect "${ch.name}"?`)) return;
    this.disconnecting = ch.id;
    this.api.disconnectChannel(ch.id).subscribe({
      next: () => {
        this.channels = this.channels.filter(c => c.id !== ch.id);
        this.disconnecting = null;
        this.successMsg = 'Channel disconnected.';
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: () => this.disconnecting = null
    });
  }
}
