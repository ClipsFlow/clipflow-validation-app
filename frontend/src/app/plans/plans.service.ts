import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cancellation, Plan, PlanConsumption } from './plans.models';

/** Planos e assinatura (Account), e o uso (Monitoring). */
@Injectable({ providedIn: 'root' })
export class PlansService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/account`;

  list(): Observable<Plan[]> {
    return this.http.get<Plan[]>(`${this.base}/plans`);
  }

  usage(): Observable<PlanConsumption> {
    return this.http
      .get<{ plan: PlanConsumption }>(`${environment.apiUrl}/api/channels`, { params: { page: 1, pageSize: 1 } })
      .pipe(map((page) => page.plan));
  }

  /** O endereço do checkout do Stripe. */
  subscribe(planCode: string): Observable<string> {
    return this.http
      .post<{ checkoutUrl: string }>(`${this.base}/subscriptions`, { planCode })
      .pipe(map((response) => response.checkoutUrl));
  }

  change(planCode: string): Observable<void> {
    return this.http.put(`${this.base}/subscriptions/current`, { planCode }).pipe(map(() => undefined));
  }

  cancel(): Observable<Cancellation> {
    return this.http.delete<Cancellation>(`${this.base}/subscriptions/current`);
  }

  /** O portal do Stripe, onde o cartão é trocado. */
  billingPortal(): Observable<string> {
    return this.http
      .post<{ portalUrl: string }>(`${this.base}/subscriptions/portal`, {})
      .pipe(map((response) => response.portalUrl));
  }
}
