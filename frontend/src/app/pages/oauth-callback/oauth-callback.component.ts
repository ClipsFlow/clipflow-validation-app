import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="callback-page">
      <div class="orb"></div>
      <div class="callback-card">
        <div *ngIf="status === 'loading'" class="state">
          <span class="spinner big-spinner"></span>
          <p>Connecting your account…</p>
        </div>
        <div *ngIf="status === 'success'" class="state">
          <div class="result-icon icon-success">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 6 9 17l-5-5"/>
            </svg>
          </div>
          <h2>Account connected!</h2>
          <p>{{ message }}</p>
          <p class="redirect-hint">Redirecting to channels…</p>
        </div>
        <div *ngIf="status === 'error'" class="state">
          <div class="result-icon icon-error">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
          </div>
          <h2>Connection failed</h2>
          <p class="text-danger">{{ message }}</p>
          <button class="btn btn-primary" (click)="router.navigate(['/channels'])">
            Back to Channels
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .callback-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg);
      position: relative;
      overflow: hidden;
      padding: 1rem;
    }
    .orb {
      position: absolute; width: 500px; height: 500px; border-radius: 50%;
      top: -180px; left: 50%; transform: translateX(-50%);
      background: radial-gradient(circle, rgba(124, 58, 237, 0.28), transparent 70%);
      filter: blur(80px); pointer-events: none;
    }
    .callback-card {
      background: rgba(20, 16, 31, 0.85);
      backdrop-filter: blur(20px);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 3rem 2.5rem;
      text-align: center;
      min-width: 340px;
      box-shadow: var(--shadow);
      position: relative;
      animation: fadeUp 0.35s ease both;
    }
    .state { display: flex; flex-direction: column; align-items: center; gap: 0.9rem; }
    .big-spinner { width: 36px; height: 36px; border-width: 3px; }
    .result-icon {
      width: 56px; height: 56px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
    }
    .icon-success { background: rgba(52, 211, 153, 0.12); color: var(--success); border: 1px solid rgba(52, 211, 153, 0.3); }
    .icon-error { background: rgba(248, 113, 113, 0.12); color: var(--danger); border: 1px solid rgba(248, 113, 113, 0.3); }
    h2 { font-size: 1.2rem; font-weight: 800; letter-spacing: -0.01em; }
    p { color: var(--text-muted); font-size: 0.88rem; }
    .redirect-hint { font-size: 0.76rem; color: var(--text-dim); }
  `]
})
export class OAuthCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private api = inject(ApiService);

  status: 'loading' | 'success' | 'error' = 'loading';
  message = '';

  ngOnInit() {
    const params = this.route.snapshot.queryParamMap;
    const code = params.get('code') ?? '';
    const state = params.get('state') ?? '';
    const platform = params.get('platform') ?? this.detectPlatformFromState(state);

    if (!code) {
      this.status = 'error';
      this.message = 'No authorization code received from platform.';
      return;
    }

    this.api.oauthCallback(code, state, platform).subscribe({
      next: res => {
        this.status = 'success';
        this.message = `"${res.channel.name}" connected successfully.`;
        setTimeout(() => this.router.navigate(['/channels']), 2000);
      },
      error: e => {
        this.status = 'error';
        this.message = e?.error?.message || 'Failed to finalize OAuth connection.';
      }
    });
  }

  private detectPlatformFromState(state: string): string {
    // state might encode platform in real implementations
    return 'youtube';
  }
}
