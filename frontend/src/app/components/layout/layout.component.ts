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
          <span class="logo-text" *ngIf="!collapsed()">ClipFlow</span>
          <button class="collapse-btn" (click)="collapsed.set(!collapsed())">
            {{ collapsed() ? '→' : '←' }}
          </button>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span>
            <span class="nav-label" *ngIf="!collapsed()">Dashboard</span>
          </a>
          <a routerLink="/channels" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📡</span>
            <span class="nav-label" *ngIf="!collapsed()">Channels</span>
          </a>
          <a routerLink="/clips" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🎬</span>
            <span class="nav-label" *ngIf="!collapsed()">Clips</span>
          </a>
          <a routerLink="/upload" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">⬆️</span>
            <span class="nav-label" *ngIf="!collapsed()">Upload</span>
          </a>
        </nav>

        <div class="sidebar-footer" *ngIf="user$ | async as user">
          <img [src]="user.avatarUrl" [alt]="user.name" class="avatar" *ngIf="user.avatarUrl" />
          <div class="user-info" *ngIf="!collapsed()">
            <span class="user-name">{{ user.name }}</span>
            <span class="user-email">{{ user.email }}</span>
          </div>
          <button class="logout-btn" (click)="logout()" title="Logout">🚪</button>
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
      width: 240px;
      background: var(--bg-card);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      transition: width 0.25s ease;
      flex-shrink: 0;
    }
    .sidebar.collapsed { width: 64px; }

    .sidebar-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1.25rem 1rem;
      border-bottom: 1px solid var(--border);
      min-height: 64px;
    }
    .logo-icon { font-size: 1.5rem; flex-shrink: 0; }
    .logo-text { font-size: 1.1rem; font-weight: 700; background: linear-gradient(135deg, var(--primary-light), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; flex: 1; white-space: nowrap; }
    .collapse-btn { background: none; border: none; cursor: pointer; color: var(--text-dim); font-size: 1rem; padding: 4px; margin-left: auto; border-radius: 4px; transition: var(--transition); }
    .collapse-btn:hover { color: var(--text); background: var(--border); }

    .sidebar-nav { flex: 1; padding: 1rem 0.5rem; display: flex; flex-direction: column; gap: 4px; }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.65rem 0.75rem;
      border-radius: var(--radius-sm);
      color: var(--text-muted);
      font-size: 0.875rem;
      font-weight: 500;
      transition: var(--transition);
      text-decoration: none;
    }
    .nav-item:hover { background: var(--bg-elevated); color: var(--text); }
    .nav-item.active { background: rgba(99,102,241,0.15); color: var(--primary-light); }
    .nav-icon { font-size: 1.1rem; flex-shrink: 0; width: 20px; text-align: center; }
    .nav-label { white-space: nowrap; }

    .sidebar-footer {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      border-top: 1px solid var(--border);
    }
    .avatar { width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; }
    .user-info { flex: 1; overflow: hidden; display: flex; flex-direction: column; }
    .user-name { font-size: 0.8rem; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-email { font-size: 0.7rem; color: var(--text-dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .logout-btn { background: none; border: none; cursor: pointer; font-size: 1rem; padding: 4px; border-radius: 4px; transition: var(--transition); }
    .logout-btn:hover { background: var(--border); }

    .main-content { flex: 1; overflow-y: auto; background: var(--bg); }
  `]
})
export class LayoutComponent {
  private auth = inject(AuthService);
  user$ = this.auth.user$;
  collapsed = signal(false);
  logout() { this.auth.logout(); }
}
