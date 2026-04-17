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
      <div class="login-card">
        <div class="logo">
          <span class="logo-icon">✂️</span>
          <span class="logo-text">ClipFlow</span>
        </div>
        <p class="tagline">Automated clip creation & multi-platform publishing</p>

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
            <input class="form-control" type="email" [(ngModel)]="email" name="email" placeholder="you@example.com" required />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input class="form-control" type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required />
          </div>
          <button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:0.5rem" type="submit" [disabled]="loading">
            <span *ngIf="loading" class="spinner" style="width:16px;height:16px"></span>
            {{ loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account') }}
          </button>
        </form>

        <p class="demo-hint">
          💡 Demo: use <strong>demo&#64;clipflow.app</strong> with any password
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
      background: radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, var(--bg) 70%);
      padding: 1rem;
    }
    .login-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
      box-shadow: var(--shadow);
    }
    .logo { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem; }
    .logo-icon { font-size: 2rem; }
    .logo-text { font-size: 1.75rem; font-weight: 700; background: linear-gradient(135deg, var(--primary-light), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .tagline { color: var(--text-muted); font-size: 0.875rem; margin-bottom: 2rem; }
    .tabs { display: flex; background: var(--bg-elevated); border-radius: var(--radius-sm); padding: 4px; margin-bottom: 1.5rem; }
    .tab { flex: 1; padding: 0.5rem; border: none; background: transparent; color: var(--text-muted); border-radius: 6px; cursor: pointer; font-size: 0.875rem; font-weight: 500; font-family: inherit; transition: var(--transition); }
    .tab.active { background: var(--primary); color: #fff; }
    .demo-hint { margin-top: 1.5rem; font-size: 0.8rem; color: var(--text-dim); text-align: center; padding: 0.75rem; background: rgba(99,102,241,0.07); border-radius: var(--radius-sm); line-height: 1.6; }
    .demo-hint strong { color: var(--primary-light); }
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
