import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type NotificationType = 'VodWithoutClips' | 'ClipsAwaitingApproval' | 'ClipsAwaitingSocialAccount';

export interface NotificationPreference {
  type: NotificationType;
  enabled: boolean;
}

/** Os avisos por e-mail (Account). */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/account/notifications`;

  list(): Observable<NotificationPreference[]> {
    return this.http.get<NotificationPreference[]>(this.base);
  }

  set(type: NotificationType, enabled: boolean): Observable<void> {
    return this.http.put<void>(`${this.base}/${type}`, { enabled });
  }
}
