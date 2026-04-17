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
      <div class="callback-card">
        <div *ngIf="status === 'loading'">
          <span class="spinner" style="width:32px;height:32px;border-width:3px"></span>
          <p>Connecting your account...</p>
        </div>
        <div *ngIf="status === 'success'">
          <div class="result-icon">✅</div>
          <h2>Account connected!</h2>
          <p>{{ message }}</p>
          <p class="redirect-hint">Redirecting to channels...</p>
        </div>
        <div *ngIf="status === 'error'">
          <div class="result-icon">❌</div>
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
    }
    .callback-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 3rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      min-width: 320px;
    }
    .result-icon { font-size: 3rem; }
    h2 { font-size: 1.25rem; font-weight: 600; }
    p { color: var(--text-muted); font-size: 0.9rem; }
    .redirect-hint { font-size: 0.8rem; color: var(--text-dim); }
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
