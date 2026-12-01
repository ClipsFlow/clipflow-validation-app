import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Channel, ChannelCreated, ChannelPage, ChannelSettings, NewChannel } from './channels.models';

/** Os canais de origem (Monitoring). */
@Injectable({ providedIn: 'root' })
export class ChannelsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/channels`;

  list(page = 1, pageSize = 50): Observable<ChannelPage> {
    return this.http.get<ChannelPage>(this.base, { params: { page, pageSize } });
  }

  add(channel: NewChannel): Observable<ChannelCreated> {
    return this.http.post<ChannelCreated>(this.base, channel);
  }

  pause(id: string): Observable<Channel> {
    return this.http.post<Channel>(`${this.base}/${id}/pause`, {});
  }

  resume(id: string): Observable<Channel> {
    return this.http.post<Channel>(`${this.base}/${id}/resume`, {});
  }

  update(id: string, settings: ChannelSettings): Observable<Channel> {
    return this.http.patch<Channel>(`${this.base}/${id}/approval`, settings);
  }
}
