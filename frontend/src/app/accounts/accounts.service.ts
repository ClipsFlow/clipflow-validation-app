import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Disconnected, Platform, PlatformSlug, SocialAccount } from './accounts.models';

/** As contas de destino (Distribution). */
@Injectable({ providedIn: 'root' })
export class AccountsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/social-accounts`;

  platforms(): Observable<Platform[]> {
    return this.http.get<Platform[]>(`${this.base}/platforms`);
  }

  list(): Observable<SocialAccount[]> {
    return this.http.get<SocialAccount[]>(this.base);
  }

  /** Para onde mandar o navegador: a tela de autorização da rede. */
  connect(platform: PlatformSlug): Observable<string> {
    return this.http
      .post<{ authorizationUrl: string }>(this.base, { platform })
      .pipe(map((response) => response.authorizationUrl));
  }

  setMaxClips(id: string, maxClipsPerVod: number): Observable<void> {
    return this.http.patch<void>(`${this.base}/${id}`, { maxClipsPerVod });
  }

  disconnect(id: string): Observable<Disconnected> {
    return this.http.delete<Disconnected>(`${this.base}/${id}`);
  }
}
