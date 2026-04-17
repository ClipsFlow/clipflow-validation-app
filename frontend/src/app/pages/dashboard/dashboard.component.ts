import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { DashboardStats } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Overview of your ClipFlow activity</p>
        </div>
        <a routerLink="/upload" class="btn btn-primary">
          ⬆️ New Upload
        </a>
      </div>

      <div *ngIf="loading" class="loading-state">
        <span class="spinner"></span> Loading stats...
      </div>

      <ng-container *ngIf="!loading && stats">
        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">📡</div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.totalChannels }}</span>
              <span class="stat-label">Connected Channels</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🎬</div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.totalClips }}</span>
              <span class="stat-label">Total Clips</span>
            </div>
          </div>
          <div class="stat-card highlight">
            <div class="stat-icon">✅</div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.publishedClips }}</span>
              <span class="stat-label">Published</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⏳</div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.pendingClips }}</span>
              <span class="stat-label">Processing</span>
            </div>
          </div>
        </div>

        <!-- Platform Status -->
        <div class="section-title">Platform Connections</div>
        <div class="platform-grid">
          <div class="platform-card" [class.connected]="stats.youTubeConnected > 0">
            <span class="platform-logo yt">▶</span>
            <div>
              <div class="platform-name">YouTube</div>
              <div class="platform-status">
                <span class="badge" [ngClass]="stats.youTubeConnected > 0 ? 'badge-success' : 'badge-muted'">
                  {{ stats.youTubeConnected > 0 ? stats.youTubeConnected + ' connected' : 'Not connected' }}
                </span>
              </div>
            </div>
            <a routerLink="/channels" class="btn btn-secondary btn-sm" style="margin-left:auto">
              {{ stats.youTubeConnected > 0 ? 'Manage' : 'Connect' }}
            </a>
          </div>
          <div class="platform-card" [class.connected]="stats.tikTokConnected > 0">
            <span class="platform-logo tt">♪</span>
            <div>
              <div class="platform-name">TikTok</div>
              <div class="platform-status">
                <span class="badge" [ngClass]="stats.tikTokConnected > 0 ? 'badge-success' : 'badge-muted'">
                  {{ stats.tikTokConnected > 0 ? stats.tikTokConnected + ' connected' : 'Not connected' }}
                </span>
              </div>
            </div>
            <a routerLink="/channels" class="btn btn-secondary btn-sm" style="margin-left:auto">
              {{ stats.tikTokConnected > 0 ? 'Manage' : 'Connect' }}
            </a>
          </div>
          <div class="platform-card" [class.connected]="stats.instagramConnected > 0">
            <span class="platform-logo ig">📸</span>
            <div>
              <div class="platform-name">Instagram</div>
              <div class="platform-status">
                <span class="badge" [ngClass]="stats.instagramConnected > 0 ? 'badge-success' : 'badge-muted'">
                  {{ stats.instagramConnected > 0 ? stats.instagramConnected + ' connected' : 'Not connected' }}
                </span>
              </div>
            </div>
            <a routerLink="/channels" class="btn btn-secondary btn-sm" style="margin-left:auto">
              {{ stats.instagramConnected > 0 ? 'Manage' : 'Connect' }}
            </a>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="section-title">Recent Activity</div>
        <div class="card">
          <div *ngIf="stats.recentActivity.length === 0" class="empty-state">
            No recent activity. <a routerLink="/upload">Upload your first clip →</a>
          </div>
          <div class="activity-list">
            <div class="activity-item" *ngFor="let item of stats.recentActivity">
              <span class="activity-dot" [ngClass]="'dot-' + item.type.toLowerCase()"></span>
              <span class="activity-desc">{{ item.description }}</span>
              <span class="activity-time">{{ item.timestamp | date:'short' }}</span>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1200px; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 2rem; gap: 1rem; }
    .page-title { font-size: 1.75rem; font-weight: 700; }
    .page-subtitle { color: var(--text-muted); margin-top: 0.25rem; }
    .loading-state { display: flex; align-items: center; gap: 0.75rem; color: var(--text-muted); padding: 3rem 0; }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: var(--transition);
    }
    .stat-card:hover { border-color: var(--primary); transform: translateY(-2px); }
    .stat-card.highlight { border-color: rgba(34,197,94,0.4); background: rgba(34,197,94,0.05); }
    .stat-icon { font-size: 1.75rem; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.75rem; font-weight: 700; line-height: 1; }
    .stat-label { font-size: 0.78rem; color: var(--text-muted); margin-top: 0.25rem; }

    .section-title { font-size: 0.78rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 0.75rem; margin-top: 0.5rem; }

    .platform-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .platform-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.875rem;
      transition: var(--transition);
    }
    .platform-card.connected { border-color: rgba(34,197,94,0.3); }
    .platform-logo { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; font-weight: 700; flex-shrink: 0; }
    .platform-logo.yt { background: rgba(255,0,0,0.15); color: #ff4444; }
    .platform-logo.tt { background: rgba(105,201,208,0.15); color: #69c9d0; }
    .platform-logo.ig { background: rgba(225,48,108,0.15); color: #e1306c; }
    .platform-name { font-weight: 600; font-size: 0.9rem; }
    .platform-status { margin-top: 2px; }

    .activity-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .activity-item { display: flex; align-items: center; gap: 0.75rem; font-size: 0.875rem; }
    .activity-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .dot-published { background: var(--success); }
    .dot-processing { background: var(--warning); }
    .dot-ready { background: var(--primary-light); }
    .dot-failed { background: var(--danger); }
    .dot-pending { background: var(--text-dim); }
    .activity-desc { flex: 1; }
    .activity-time { color: var(--text-dim); font-size: 0.78rem; white-space: nowrap; }
    .empty-state { color: var(--text-muted); padding: 1rem 0; }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  stats: DashboardStats | null = null;
  loading = true;

  ngOnInit() {
    this.api.getStats().subscribe({
      next: s => { this.stats = s; this.loading = false; },
      error: () => this.loading = false
    });
  }
}
