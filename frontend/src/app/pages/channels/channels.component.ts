import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Channel } from '../../models/models';

@Component({
  selector: 'app-channels',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Channels</h1>
          <p class="page-subtitle">Connect your social media accounts to enable publishing</p>
        </div>
      </div>

      <div *ngIf="error" class="alert alert-error">{{ error }}</div>
      <div *ngIf="successMsg" class="alert alert-success">{{ successMsg }}</div>

      <!-- Connected Channels -->
      <div class="section-title">Connected Accounts</div>
      <div *ngIf="loading" class="loading-state"><span class="spinner"></span> Loading...</div>

      <div *ngIf="!loading">
        <div *ngIf="channels.length === 0" class="card empty-card">
          <div class="empty-icon">📡</div>
          <p>No channels connected yet. Connect a platform below to start publishing.</p>
        </div>

        <div class="channels-list" *ngIf="channels.length > 0">
          <div class="channel-item card" *ngFor="let ch of channels">
            <div class="channel-platform-badge" [ngClass]="'p-' + ch.platform.toLowerCase()">
              {{ platformEmoji(ch.platform) }}
            </div>
            <div class="channel-details">
              <div class="channel-name">{{ ch.name }}</div>
              <div class="channel-meta">
                <span class="platform-tag">{{ ch.platform }}</span>
                <span class="channel-id">ID: {{ ch.externalId }}</span>
              </div>
              <div class="channel-since">Connected {{ ch.connectedAt | date:'mediumDate' }}</div>
            </div>
            <span class="badge" [ngClass]="ch.status === 'Active' ? 'badge-success' : 'badge-warning'">
              {{ ch.status }}
            </span>
            <button class="btn btn-danger btn-sm" (click)="disconnect(ch)" [disabled]="disconnecting === ch.id">
              {{ disconnecting === ch.id ? '...' : 'Disconnect' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Connect New Platform -->
      <div class="section-title" style="margin-top:2rem">Connect a Platform</div>
      <div class="connect-grid">
        <div class="connect-card" *ngFor="let p of platforms">
          <div class="connect-card-header">
            <span class="platform-icon">{{ p.emoji }}</span>
            <div>
              <div class="connect-name">{{ p.name }}</div>
              <div class="connect-desc">{{ p.desc }}</div>
            </div>
          </div>
          <ul class="scope-list">
            <li *ngFor="let s of p.scopes">✓ {{ s }}</li>
          </ul>
          <button class="btn btn-primary" style="width:100%;justify-content:center" (click)="connect(p.key)" [disabled]="connecting === p.key">
            <span *ngIf="connecting === p.key" class="spinner" style="width:14px;height:14px"></span>
            {{ connecting === p.key ? 'Redirecting...' : '+ Connect ' + p.name }}
          </button>
        </div>
      </div>

      <!-- OAuth Info -->
      <div class="card oauth-info" style="margin-top:1.5rem">
        <h3 style="margin-bottom:0.75rem;font-size:0.95rem">🔐 About OAuth Authorization</h3>
        <p>ClipFlow uses the official OAuth 2.0 flow for each platform. Your credentials are <strong>never stored</strong> — only the access token returned by the platform is saved securely. You can revoke access at any time from your platform settings.</p>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1000px; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    .page-title { font-size: 1.75rem; font-weight: 700; }
    .page-subtitle { color: var(--text-muted); margin-top: 0.25rem; }
    .loading-state { display: flex; align-items: center; gap: 0.75rem; color: var(--text-muted); padding: 2rem 0; }
    .section-title { font-size: 0.78rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 0.75rem; }

    .empty-card { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 3rem; text-align: center; color: var(--text-muted); }
    .empty-icon { font-size: 3rem; }

    .channels-list { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
    .channel-item { display: flex; align-items: center; gap: 1rem; }
    .channel-platform-badge { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; flex-shrink: 0; }
    .p-youtube { background: rgba(255,0,0,0.12); }
    .p-tiktok  { background: rgba(105,201,208,0.12); }
    .p-instagram { background: rgba(225,48,108,0.12); }
    .channel-details { flex: 1; }
    .channel-name { font-weight: 600; }
    .channel-meta { display: flex; gap: 0.5rem; align-items: center; margin-top: 2px; }
    .platform-tag { font-size: 0.72rem; background: rgba(99,102,241,0.15); color: var(--primary-light); padding: 1px 6px; border-radius: 4px; }
    .channel-id { font-size: 0.75rem; color: var(--text-dim); }
    .channel-since { font-size: 0.75rem; color: var(--text-dim); margin-top: 2px; }

    .connect-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
    .connect-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      transition: var(--transition);
    }
    .connect-card:hover { border-color: var(--primary); }
    .connect-card-header { display: flex; align-items: center; gap: 0.875rem; }
    .platform-icon { font-size: 2rem; }
    .connect-name { font-weight: 700; font-size: 1rem; }
    .connect-desc { font-size: 0.78rem; color: var(--text-muted); }
    .scope-list { list-style: none; display: flex; flex-direction: column; gap: 0.3rem; }
    .scope-list li { font-size: 0.8rem; color: var(--text-muted); }
    .oauth-info { background: rgba(99,102,241,0.05); font-size: 0.875rem; color: var(--text-muted); line-height: 1.7; }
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
      emoji: '▶️',
      desc: 'Upload Shorts & regular videos',
      scopes: ['Upload videos', 'Manage channel', 'Read analytics']
    },
    {
      key: 'tiktok',
      name: 'TikTok',
      emoji: '🎵',
      desc: 'Post clips as TikTok videos',
      scopes: ['User info (basic)', 'Video publish', 'Video upload']
    },
    {
      key: 'instagram',
      name: 'Instagram',
      emoji: '📸',
      desc: 'Post Reels to your profile',
      scopes: ['Basic profile access', 'Content publish']
    }
  ];

  platformEmoji(p: string): string {
    return { YouTube: '▶️', TikTok: '🎵', Instagram: '📸' }[p] ?? '📺';
  }

  ngOnInit() {
    this.loadChannels();
  }

  loadChannels() {
    this.loading = true;
    this.api.getChannels().subscribe({
      next: ch => { this.channels = ch; this.loading = false; },
      error: () => this.loading = false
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
            this.successMsg = `✅ ${r.channel.name} connected successfully!`;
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
