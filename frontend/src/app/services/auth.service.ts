import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { LoginResponse, User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl;

  private _user = new BehaviorSubject<User | null>(this.loadUser());
  user$ = this._user.asObservable();

  get isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem('cf_token');
  }

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password }).pipe(
      tap(res => this.saveSession(res))
    );
  }

  register(name: string, email: string, password: string) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/register`, { name, email, password }).pipe(
      tap(res => this.saveSession(res))
    );
  }

  logout() {
    localStorage.removeItem('cf_token');
    localStorage.removeItem('cf_user');
    this._user.next(null);
    this.router.navigate(['/login']);
  }

  private saveSession(res: LoginResponse) {
    localStorage.setItem('cf_token', res.token);
    const user: User = { name: res.name, email: res.email, avatarUrl: res.avatarUrl };
    localStorage.setItem('cf_user', JSON.stringify(user));
    this._user.next(user);
  }

  private loadUser(): User | null {
    const raw = localStorage.getItem('cf_user');
    return raw ? JSON.parse(raw) : null;
  }
}
