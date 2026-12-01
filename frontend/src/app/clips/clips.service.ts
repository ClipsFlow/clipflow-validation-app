import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClipFilter, ClipPage, DetectedVod, VodProgress, VodRow } from './clips.models';

/** Os clipes e o andamento dos vídeos (Clipping e Monitoring). */
@Injectable({ providedIn: 'root' })
export class ClipsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/clips`;

  list(page: number, pageSize: number, filter: ClipFilter = {}): Observable<ClipPage> {
    return this.http.get<ClipPage>(this.base, { params: { page, pageSize, ...filter } });
  }

  /** Os vídeos recentes, com a etapa em que cada um está. */
  vods(): Observable<VodRow[]> {
    return forkJoin({
      detected: this.http.get<DetectedVod[]>(`${environment.apiUrl}/api/channels/vods`),
      progress: this.http.get<VodProgress[]>(`${this.base}/vods`),
    }).pipe(
      map(({ detected, progress }) => {
        const byId = new Map(progress.map((p) => [p.vodId, p]));

        return detected.map((vod) => ({ vod, progress: byId.get(vod.id) ?? null }));
      }),
    );
  }

  /** URL temporária do vídeo do clipe, para a prévia e o download. */
  downloadUrl(id: string): Observable<string> {
    return this.http.get<{ url: string }>(`${this.base}/${id}/download`).pipe(map((response) => response.url));
  }

  approve(id: string): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/approve`, {});
  }

  reject(id: string): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/reject`, {});
  }

  republish(id: string, socialAccountId: string): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/republish`, { socialAccountId });
  }
}
