import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>

      <div class="login-card">
        <div class="logo">
          <span class="brand-mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="#fff"/>
            </svg>
          </span>
          <span class="logo-text">ClipFlow</span>
        </div>

        <h1 class="headline">
          Turn long videos into <span class="gradient-text">viral clips</span>
        </h1>
        <p class="tagline">AI-powered clipping and one-click publishing to YouTube, TikTok and Instagram.</p>

        <button class="google-btn" type="button" (click)="demoLogin()" [disabled]="loading">
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"/>
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.3 5.3C41.4 34.9 44 30 44 24c0-1.3-.1-2.7-.4-3.9z"/>
          </svg>
          Continue with Google
        </button>

        <div class="or-divider"><span>or continue with email</span></div>

        <div class="tabs">
          <button class="tab" [class.active]="mode === 'login'" (click)="mode = 'login'">Sign In</button>
          <button class="tab" [class.active]="mode === 'register'" (click)="mode = 'register'">Register</button>
        </div>

        <div *ngIf="error" class="alert alert-error">{{ error }}</div>

        <form (ngSubmit)="submit()">
          <div class="form-group" *ngIf="mode === 'register'">
            <label>Full Name</label>
            <input class="form-control" type="text" [(ngModel)]="name" name="name" placeholder="Your name" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input class="form-control" type="email" [(ngModel)]="email" name="email" placeholder="you&#64;example.com" required />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input class="form-control" type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required />
          </div>
          <button class="btn btn-primary btn-lg submit-btn" type="submit" [disabled]="loading">
            <span *ngIf="loading" class="spinner" style="width:16px;height:16px"></span>
            {{ loading ? 'Please wait…' : (mode === 'login' ? 'Sign In' : 'Create free account') }}
          </button>
        </form>

        <p class="demo-hint">
          Demo: use <strong>demo&#64;clipflow.app</strong> with any password
        </p>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg);
      padding: 1.5rem;
      position: relative;
      overflow: hidden;
    }
    .orb {
      position: absolute; border-radius: 50%; filter: blur(90px); pointer-events: none;
    }
    .orb-1 {
      width: 480px; height: 480px; top: -160px; right: -80px;
      background: radial-gradient(circle, rgba(124, 58, 237, 0.35), transparent 70%);
    }
    .orb-2 {
      width: 420px; height: 420px; bottom: -140px; left: -100px;
      background: radial-gradient(circle, rgba(217, 70, 239, 0.22), transparent 70%);
    }

    .login-card {
      background: rgba(20, 16, 31, 0.85);
      backdrop-filter: blur(20px);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 2.5rem;
      width: 100%;
      max-width: 440px;
      box-shadow: var(--shadow);
      position: relative;
      animation: fadeUp 0.4s ease both;
    }

    .logo { display: flex; align-items: center; gap: 0.65rem; margin-bottom: 1.5rem; }
    .brand-mark {
      width: 34px; height: 34px; border-radius: 10px;
      background: var(--grad);
      display: flex; align-items: center; justify-content: center;
      box-shadow: var(--glow-sm);
    }
    .logo-text { font-size: 1.3rem; font-weight: 800; letter-spacing: -0.02em; }

    .headline { font-size: 1.55rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1.25; margin-bottom: 0.5rem; }
    .tagline { color: var(--text-muted); font-size: 0.88rem; margin-bottom: 1.75rem; line-height: 1.55; }

    .google-btn {
      display: flex; align-items: center; justify-content: center; gap: 0.6rem;
      width: 100%; padding: 0.7rem 1rem;
      background: #fff; color: #1f1f1f;
      border: none; border-radius: var(--radius-sm);
      font-family: inherit; font-size: 0.875rem; font-weight: 600;
      cursor: pointer; transition: var(--transition);
    }
    .google-btn:hover { background: #ececec; transform: translateY(-1px); }
    .google-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .or-divider {
      display: flex; align-items: center; gap: 0.75rem;
      margin: 1.4rem 0; color: var(--text-dim); font-size: 0.75rem;
    }
    .or-divider::before, .or-divider::after {
      content: ''; flex: 1; height: 1px; background: var(--border);
    }

    .tabs {
      display: flex; background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm); padding: 4px; margin-bottom: 1.4rem;
    }
    .tab {
      flex: 1; padding: 0.5rem; border: none; background: transparent;
      color: var(--text-muted); border-radius: 7px; cursor: pointer;
      font-size: 0.85rem; font-weight: 600; font-family: inherit; transition: var(--transition);
    }
    .tab.active { background: var(--grad); color: #fff; box-shadow: var(--glow-sm); }

    .submit-btn { width: 100%; margin-top: 0.35rem; }

    .demo-hint {
      margin-top: 1.4rem; font-size: 0.78rem; color: var(--text-dim); text-align: center;
      padding: 0.7rem; background: rgba(139, 92, 246, 0.07);
      border: 1px solid rgba(139, 92, 246, 0.15);
      border-radius: var(--radius-sm);
    }
    .demo-hint strong { color: var(--primary-soft); }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  mode: 'login' | 'register' = 'login';
  name = '';
  email = '';
  password = '';
  loading = false;
  error = '';

  demoLogin() {
    this.mode = 'login';
    this.email = 'demo@clipflow.app';
    this.password = 'demo1234';
    this.submit();
  }

  submit() {
    this.error = '';
    this.loading = true;
    const obs = this.mode === 'login'
      ? this.auth.login(this.email, this.password)
      : this.auth.register(this.name, this.email, this.password);

    obs.subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => {
        this.error = e?.error?.message || 'Authentication failed. Please try again.';
        this.loading = false;
      }
    });
  }
}
