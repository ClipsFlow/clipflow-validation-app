import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Channel, Clip, DashboardStats, OAuthInitResponse, UploadJob } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  // Dashboard
  getStats() {
    return this.http.get<DashboardStats>(`${this.api}/dashboard/stats`);
  }

  // Channels
  getChannels() {
    return this.http.get<Channel[]>(`${this.api}/channels`);
  }

  initOAuth(platform: string) {
    return this.http.get<OAuthInitResponse>(`${this.api}/channels/oauth/init/${platform}`);
  }

  oauthCallback(code: string, state: string, platform: string) {
    return this.http.post<{ success: boolean; message: string; channel: Channel }>(
      `${this.api}/channels/oauth/callback`, { code, state, platform }
    );
  }

  disconnectChannel(id: string) {
    return this.http.delete(`${this.api}/channels/${id}`);
  }

  // Clips
  getClips(channelId?: string, status?: string) {
    let params = new HttpParams();
    if (channelId) params = params.set('channelId', channelId);
    if (status) params = params.set('status', status);
    return this.http.get<Clip[]>(`${this.api}/clips`, { params });
  }

  getClip(id: string) {
    return this.http.get<Clip>(`${this.api}/clips/${id}`);
  }

  createClip(data: { channelId: string; title: string; description?: string; tags?: string; sourceVideoUrl: string; durationSeconds: number }) {
    return this.http.post<Clip>(`${this.api}/clips`, data);
  }

  publishClip(clipId: string, req: { clipId: string; channelId: string; title: string; description?: string; tags?: string }) {
    return this.http.post<UploadJob>(`${this.api}/clips/${clipId}/publish`, req);
  }

  getClipJobs(clipId: string) {
    return this.http.get<UploadJob[]>(`${this.api}/clips/${clipId}/jobs`);
  }

  getJobStatus(jobId: string) {
    return this.http.get<UploadJob>(`${this.api}/clips/jobs/${jobId}/status`);
  }
}
