import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { DashboardStats } from '../../models/models';
import { MOCK_STATS } from '../../services/mock-data';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page">
      <!-- Hero -->
      <section class="hero">
        <span class="hero-eyebrow" *ngIf="user$ | async as user">Welcome back, {{ firstName(user.name) }} 👋</span>
        <h1 class="hero-title">Turn any stream into <span class="gradient-text">viral clips</span></h1>
        <p class="hero-sub">Paste a link and let AI find the best moments, add captions and publish everywhere.</p>

        <form class="hero-input-wrap" (ngSubmit)="startFromUrl()">
          <svg class="link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
          </svg>
          <input class="hero-input" type="url" [(ngModel)]="heroUrl" name="heroUrl"
            placeholder="Drop a YouTube, Twitch or Kick link…" />
          <button class="btn btn-primary hero-btn" type="submit">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9.9 2.5 11 6.9l4.4 1.1L11 9.1 9.9 13.5 8.8 9.1 4.4 8 8.8 6.9 9.9 2.5zM18 11l.8 2.7 2.7.8-2.7.8L18 18l-.8-2.7-2.7-.8 2.7-.8L18 11zM7 15l.9 3.1 3.1.9-3.1.9L7 23l-.9-3.1L3 19l3.1-.9L7 15z"/>
            </svg>
            Get clips
          </button>
        </form>
        <div class="hero-sources">
          <span>Works with</span>
          <span class="src-chip">YouTube</span>
          <span class="src-chip">Twitch</span>
          <span class="src-chip">Kick</span>
          <span class="src-chip">MP4</span>
        </div>
      </section>

      <div *ngIf="loading" class="loading-state">
        <span class="spinner"></span> Loading stats…
      </div>

      <ng-container *ngIf="!loading && stats">
        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon ic-purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/>
                <circle cx="12" cy="12" r="2"/>
                <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/>
              </svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.totalChannels }}</span>
              <span class="stat-label">Connected channels</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon ic-blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/>
                <path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/>
                <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>
              </svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.totalClips }}</span>
              <span class="stat-label">Total clips</span>
            </div>
            <span class="stat-delta up">+12%</span>
          </div>
          <div class="stat-card">
            <div class="stat-icon ic-green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m22 4-10 10.01-3-3"/>
              </svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.publishedClips }}</span>
              <span class="stat-label">Published</span>
            </div>
            <span class="stat-delta up">+8%</span>
          </div>
          <div class="stat-card">
            <div class="stat-icon ic-amber">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
              </svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.pendingClips }}</span>
              <span class="stat-label">Processing</span>
            </div>
          </div>
        </div>

        <!-- Platform Status -->
        <div class="section-title">Publishing destinations</div>
        <div class="platform-grid">
          <div class="platform-card" [class.connected]="stats.youTubeConnected > 0">
            <span class="platform-logo yt-tile">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M9.5 15.6V8.4l6.4 3.6-6.4 3.6z"/></svg>
            </span>
            <div>
              <div class="platform-name">YouTube Shorts</div>
              <div class="platform-status">
                <span class="badge" [ngClass]="stats.youTubeConnected > 0 ? 'badge-success' : 'badge-muted'">
                  {{ stats.youTubeConnected > 0 ? stats.youTubeConnected + ' connected' : 'Not connected' }}
                </span>
              </div>
            </div>
            <a routerLink="/channels" class="btn btn-secondary btn-sm platform-cta">
              {{ stats.youTubeConnected > 0 ? 'Manage' : 'Connect' }}
            </a>
          </div>
          <div class="platform-card" [class.connected]="stats.tikTokConnected > 0">
            <span class="platform-logo tt-tile">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
                <path d="M19.6 7.3a5 5 0 0 1-3.4-1.3 5 5 0 0 1-1.6-3.3h-3.2v13.7a2.9 2.9 0 1 1-2.1-2.8V10.3a6.2 6.2 0 1 0 5.3 6.1V9.9a8.2 8.2 0 0 0 5 1.7V7.3z"/>
              </svg>
            </span>
            <div>
              <div class="platform-name">TikTok</div>
              <div class="platform-status">
                <span class="badge" [ngClass]="stats.tikTokConnected > 0 ? 'badge-success' : 'badge-muted'">
                  {{ stats.tikTokConnected > 0 ? stats.tikTokConnected + ' connected' : 'Not connected' }}
                </span>
              </div>
            </div>
            <a routerLink="/channels" class="btn btn-secondary btn-sm platform-cta">
              {{ stats.tikTokConnected > 0 ? 'Manage' : 'Connect' }}
            </a>
          </div>
          <div class="platform-card" [class.connected]="stats.instagramConnected > 0">
            <span class="platform-logo ig-tile">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/>
                <circle cx="12" cy="12" r="4.2"/>
                <circle cx="17.3" cy="6.7" r="1.1" fill="#fff" stroke="none"/>
              </svg>
            </span>
            <div>
              <div class="platform-name">Instagram Reels</div>
              <div class="platform-status">
                <span class="badge" [ngClass]="stats.instagramConnected > 0 ? 'badge-success' : 'badge-muted'">
                  {{ stats.instagramConnected > 0 ? stats.instagramConnected + ' connected' : 'Not connected' }}
                </span>
              </div>
            </div>
            <a routerLink="/channels" class="btn btn-secondary btn-sm platform-cta">
              {{ stats.instagramConnected > 0 ? 'Manage' : 'Connect' }}
            </a>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="section-title">Recent activity</div>
        <div class="card activity-card">
          <div *ngIf="stats.recentActivity.length === 0" class="empty-state">
            No recent activity. <a routerLink="/upload">Create your first clip →</a>
          </div>
          <div class="activity-list">
            <div class="activity-item" *ngFor="let item of stats.recentActivity">
              <span class="activity-dot" [ngClass]="'dot-' + item.type.toLowerCase()"></span>
              <span class="activity-desc">{{ item.description }}</span>
              <span class="activity-time">{{ item.timestamp | date:'MMM d, HH:mm' }}</span>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    /* Hero */
    .hero { text-align: center; padding: 1.5rem 0 2.75rem; }
    .hero-eyebrow { font-size: 0.85rem; color: var(--text-muted); display: block; margin-bottom: 0.75rem; }
    .hero-title { font-size: clamp(1.7rem, 3.5vw, 2.4rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.15; }
    .hero-sub { color: var(--text-muted); margin-top: 0.6rem; font-size: 0.95rem; }

    .hero-input-wrap {
      display: flex; align-items: center; gap: 0.5rem;
      max-width: 640px; margin: 1.75rem auto 0;
      padding: 0.5rem 0.5rem 0.5rem 1.1rem;
      border-radius: 16px;
      border: 1px solid transparent;
      background:
        linear-gradient(var(--bg-card), var(--bg-card)) padding-box,
        linear-gradient(135deg, rgba(168, 85, 247, 0.7), rgba(99, 102, 241, 0.5), rgba(217, 70, 239, 0.6)) border-box;
      box-shadow: 0 10px 40px rgba(124, 58, 237, 0.18);
      transition: var(--transition);
    }
    .hero-input-wrap:focus-within { box-shadow: 0 10px 48px rgba(124, 58, 237, 0.32); }
    .link-icon { color: var(--text-dim); flex-shrink: 0; }
    .hero-input {
      flex: 1; background: transparent; border: none; outline: none;
      color: var(--text); font-family: inherit; font-size: 0.92rem;
      min-width: 0;
    }
    .hero-input::placeholder { color: var(--text-dim); }
    .hero-btn { border-radius: 11px; padding: 0.7rem 1.4rem; }

    .hero-sources {
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      margin-top: 1rem; font-size: 0.75rem; color: var(--text-dim); flex-wrap: wrap;
    }
    .src-chip {
      background: var(--bg-card); border: 1px solid var(--border);
      padding: 2px 10px; border-radius: 999px; color: var(--text-muted); font-weight: 600;
    }

    /* Stats */
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2.25rem; }
    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.9rem;
      position: relative;
      transition: var(--transition);
    }
    .stat-card:hover { border-color: var(--border-strong); transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.35); }
    .stat-icon {
      width: 42px; height: 42px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .ic-purple { background: rgba(139, 92, 246, 0.14); color: var(--primary-soft); }
    .ic-blue   { background: rgba(96, 165, 250, 0.12); color: #93C5FD; }
    .ic-green  { background: rgba(52, 211, 153, 0.12); color: var(--success); }
    .ic-amber  { background: rgba(251, 191, 36, 0.12); color: var(--warning); }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.7rem; font-weight: 800; line-height: 1; letter-spacing: -0.02em; }
    .stat-label { font-size: 0.76rem; color: var(--text-muted); margin-top: 0.35rem; }
    .stat-delta {
      position: absolute; top: 0.9rem; right: 0.9rem;
      font-size: 0.68rem; font-weight: 700; padding: 2px 7px; border-radius: 999px;
    }
    .stat-delta.up { color: var(--success); background: rgba(52, 211, 153, 0.1); }

    /* Platforms */
    .platform-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 2.25rem; }
    .platform-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.2rem;
      display: flex;
      align-items: center;
      gap: 0.9rem;
      transition: var(--transition);
    }
    .platform-card:hover { border-color: var(--border-strong); }
    .platform-card.connected { border-color: rgba(52, 211, 153, 0.25); }
    .platform-logo {
      width: 42px; height: 42px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .yt-tile { background: #FF0000; box-shadow: 0 4px 16px rgba(255, 0, 0, 0.25); }
    .tt-tile { background: #0F0F0F; border: 1px solid #333; }
    .tt-tile svg { filter: drop-shadow(1.5px 0 0 #FE2C55) drop-shadow(-1.5px 0 0 #25F4EE); }
    .ig-tile { background: linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888); box-shadow: 0 4px 16px rgba(220, 39, 67, 0.25); }
    .platform-name { font-weight: 700; font-size: 0.9rem; }
    .platform-status { margin-top: 4px; }
    .platform-cta { margin-left: auto; }

    /* Activity */
    .activity-card { padding: 0.6rem 1.5rem; }
    .activity-list { display: flex; flex-direction: column; }
    .activity-item {
      display: flex; align-items: center; gap: 0.85rem; font-size: 0.87rem;
      padding: 0.8rem 0; border-bottom: 1px solid var(--border);
    }
    .activity-item:last-child { border-bottom: none; }
    .activity-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .dot-published  { background: var(--success); box-shadow: 0 0 8px rgba(52, 211, 153, 0.6); }
    .dot-processing { background: var(--warning); box-shadow: 0 0 8px rgba(251, 191, 36, 0.6); }
    .dot-ready      { background: var(--primary-soft); box-shadow: 0 0 8px rgba(167, 139, 250, 0.6); }
    .dot-failed     { background: var(--danger); box-shadow: 0 0 8px rgba(248, 113, 113, 0.6); }
    .dot-pending    { background: var(--text-dim); }
    .activity-desc { flex: 1; }
    .activity-time { color: var(--text-dim); font-size: 0.75rem; white-space: nowrap; }
    .empty-state { color: var(--text-muted); padding: 1rem 0; }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  user$ = inject(AuthService).user$;

  stats: DashboardStats | null = null;
  loading = true;
  heroUrl = '';

  ngOnInit() {
    this.api.getStats().subscribe({
      next: s => { this.stats = s; this.loading = false; },
      error: () => { this.stats = MOCK_STATS; this.loading = false; }
    });
  }

  firstName(name: string): string {
    return name.split(' ')[0];
  }

  startFromUrl() {
    this.router.navigate(['/upload'], this.heroUrl ? { queryParams: { url: this.heroUrl } } : undefined);
  }
}
