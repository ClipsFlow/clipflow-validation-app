import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="layout">
      <!-- Sidebar -->
      <aside class="sidebar" [class.collapsed]="collapsed()">
        <div class="sidebar-header">
          <a routerLink="/dashboard" class="brand">
            <span class="brand-mark">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="#fff"/>
              </svg>
            </span>
            <span class="brand-name" *ngIf="!collapsed()">ClipFlow</span>
          </a>
          <button class="collapse-btn" (click)="collapsed.set(!collapsed())" [title]="collapsed() ? 'Expand' : 'Collapse'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path *ngIf="!collapsed()" d="m15 18-6-6 6-6"/>
              <path *ngIf="collapsed()" d="m9 18 6-6-6-6"/>
            </svg>
          </button>
        </div>

        <div class="new-project-wrap">
          <a routerLink="/upload" class="btn btn-primary new-project-btn" [class.icon-only]="collapsed()" title="New project">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <path d="M5 12h14"/><path d="M12 5v14"/>
            </svg>
            <span *ngIf="!collapsed()">New project</span>
          </a>
        </div>

        <nav class="sidebar-nav">
          <span class="nav-section" *ngIf="!collapsed()">Workspace</span>

          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item" title="Home">
            <svg class="nav-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 9.5 12 3l9 6.5V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>
            </svg>
            <span class="nav-label" *ngIf="!collapsed()">Home</span>
          </a>

          <a routerLink="/clips" routerLinkActive="active" class="nav-item" title="Clips">
            <svg class="nav-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/>
              <path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/>
              <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>
            </svg>
            <span class="nav-label" *ngIf="!collapsed()">Clips</span>
          </a>

          <a routerLink="/channels" routerLinkActive="active" class="nav-item" title="Channels">
            <svg class="nav-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/>
              <circle cx="12" cy="12" r="2"/>
              <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/>
            </svg>
            <span class="nav-label" *ngIf="!collapsed()">Channels</span>
          </a>

          <a routerLink="/upload" routerLinkActive="active" class="nav-item" title="Upload">
            <svg class="nav-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 13v8"/><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="m8 17 4-4 4 4"/>
            </svg>
            <span class="nav-label" *ngIf="!collapsed()">Upload</span>
          </a>
        </nav>

        <div class="sidebar-bottom">
          <!-- Credits / plan card -->
          <div class="credits-card" *ngIf="!collapsed()">
            <div class="credits-top">
              <span class="plan-tag">Free plan</span>
              <span class="credits-count">87<span class="credits-total">/100</span></span>
            </div>
            <div class="progress-bar credits-bar">
              <div class="progress-bar-fill" style="width: 87%"></div>
            </div>
            <span class="credits-hint">credits left this month</span>
            <button class="btn btn-secondary btn-sm upgrade-btn">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
              Upgrade to Pro
            </button>
          </div>

          <!-- User -->
          <div class="sidebar-footer" *ngIf="user$ | async as user">
            <img *ngIf="user.avatarUrl" [src]="user.avatarUrl" [alt]="user.name" class="avatar" />
            <span *ngIf="!user.avatarUrl" class="avatar avatar-initials">{{ initials(user.name) }}</span>
            <div class="user-info" *ngIf="!collapsed()">
              <span class="user-name">{{ user.name }}</span>
              <span class="user-email">{{ user.email }}</span>
            </div>
            <button class="logout-btn" (click)="logout()" title="Logout" *ngIf="!collapsed()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <!-- Main content -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .layout { display: flex; height: 100vh; overflow: hidden; }

    .sidebar {
      width: 248px;
      background: var(--bg-soft);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      transition: width 0.25s ease;
      flex-shrink: 0;
    }
    .sidebar.collapsed { width: 68px; }

    .sidebar-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 1.1rem 0.9rem;
      min-height: 64px;
    }
    .brand { display: flex; align-items: center; gap: 0.6rem; overflow: hidden; }
    .brand-mark {
      width: 30px; height: 30px; border-radius: 9px;
      background: var(--grad);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      box-shadow: var(--glow-sm);
    }
    .brand-name {
      font-size: 1.05rem; font-weight: 800; letter-spacing: -0.02em;
      color: var(--text); white-space: nowrap;
    }
    .collapse-btn {
      background: none; border: none; cursor: pointer; color: var(--text-dim);
      padding: 5px; margin-left: auto; border-radius: 6px;
      display: flex; align-items: center; transition: var(--transition);
    }
    .collapse-btn:hover { color: var(--text); background: var(--bg-hover); }
    .collapsed .collapse-btn { margin: 0 auto; }
    .collapsed .sidebar-header { flex-direction: column; gap: 0.75rem; padding: 1rem 0.5rem; }

    .new-project-wrap { padding: 0.25rem 0.9rem 0.75rem; }
    .new-project-btn { width: 100%; }
    .new-project-btn.icon-only { padding: 0.65rem; }
    .collapsed .new-project-wrap { padding: 0.25rem 0.65rem 0.75rem; }

    .sidebar-nav { flex: 1; padding: 0.5rem 0.65rem; display: flex; flex-direction: column; gap: 3px; overflow-y: auto; }
    .nav-section {
      font-size: 0.66rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em;
      color: var(--text-dim); padding: 0.5rem 0.75rem 0.4rem;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.62rem 0.75rem;
      border-radius: var(--radius-sm);
      color: var(--text-muted);
      font-size: 0.875rem;
      font-weight: 500;
      transition: var(--transition);
      text-decoration: none;
    }
    .collapsed .nav-item { justify-content: center; padding: 0.62rem 0; }
    .nav-item:hover { background: var(--bg-hover); color: var(--text); }
    .nav-item.active {
      background: rgba(139, 92, 246, 0.12);
      color: var(--primary-soft);
      font-weight: 600;
    }
    .nav-icon { flex-shrink: 0; }
    .nav-label { white-space: nowrap; }

    .sidebar-bottom { padding: 0.65rem; display: flex; flex-direction: column; gap: 0.65rem; }

    .credits-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 0.9rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .credits-top { display: flex; justify-content: space-between; align-items: center; }
    .plan-tag {
      font-size: 0.66rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--primary-soft);
      background: rgba(139, 92, 246, 0.12);
      border: 1px solid rgba(139, 92, 246, 0.3);
      padding: 2px 8px; border-radius: 999px;
    }
    .credits-count { font-size: 0.85rem; font-weight: 800; }
    .credits-total { color: var(--text-dim); font-weight: 600; }
    .credits-bar { height: 5px; }
    .credits-hint { font-size: 0.68rem; color: var(--text-dim); }
    .upgrade-btn { width: 100%; margin-top: 0.15rem; }
    .upgrade-btn svg { color: var(--warning); }

    .sidebar-footer {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.5rem 0.4rem;
      border-top: 1px solid var(--border);
    }
    .collapsed .sidebar-footer { justify-content: center; }
    .avatar { width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; }
    .avatar-initials {
      display: flex; align-items: center; justify-content: center;
      background: var(--grad); color: #fff;
      font-size: 0.75rem; font-weight: 700;
    }
    .user-info { flex: 1; overflow: hidden; display: flex; flex-direction: column; }
    .user-name { font-size: 0.8rem; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-email { font-size: 0.68rem; color: var(--text-dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .logout-btn {
      background: none; border: none; cursor: pointer; color: var(--text-dim);
      padding: 6px; border-radius: 6px; display: flex; transition: var(--transition);
    }
    .logout-btn:hover { background: var(--bg-hover); color: var(--danger); }

    .main-content {
      flex: 1; overflow-y: auto;
      background:
        radial-gradient(ellipse 60% 40% at 70% -10%, rgba(124, 58, 237, 0.09), transparent),
        var(--bg);
    }
  `]
})
export class LayoutComponent {
  private auth = inject(AuthService);
  user$ = this.auth.user$;
  collapsed = signal(false);

  initials(name: string): string {
    return name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
  }

  logout() { this.auth.logout(); }
}
