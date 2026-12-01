import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { Observable, switchMap } from 'rxjs';
import { load } from '../core/api/load';
import { Session } from '../core/auth/session';
import { Failure } from '../core/ui/failure';
import { Feedback } from '../core/ui/feedback';
import { Status } from '../core/ui/status';
import { Usage } from '../core/ui/usage';
import { describeSubscription } from './plan-text';
import { Plan } from './plans.models';
import { PlansService } from './plans.service';

@Component({
  selector: 'cf-plans-page',
  imports: [CurrencyPipe, Failure, MatButton, MatProgressBar, RouterLink, Status, Usage],
  templateUrl: './plans-page.html',
  styleUrl: './plans-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlansPage implements OnInit {
  private readonly service = inject(PlansService);
  private readonly session = inject(Session);
  private readonly feedback = inject(Feedback);
  private readonly document = inject(DOCUMENT);

  protected readonly me = this.session.me;
  protected readonly plans = load(() => this.service.list());
  protected readonly usage = load(() => this.service.usage());
  protected readonly busy = signal(false);

  protected readonly subscription = computed(() => this.me()?.subscription ?? null);
  protected readonly state = computed(() => {
    const subscription = this.subscription();

    return subscription ? describeSubscription(subscription) : null;
  });
  /** Se a assinatura é cobrada pelo Stripe: só essa troca, cancela e tem portal. */
  protected readonly isPaid = computed(() => {
    const code = this.subscription()?.planCode;

    return (this.plans.value() ?? []).some((plan) => plan.code === code && plan.priceMonthly > 0);
  });

  ngOnInit(): void {
    this.session.loadProfile().subscribe({ error: () => undefined });
  }

  protected choose(plan: Plan): void {
    const subscription = this.subscription();

    if (!subscription || !this.isPaid() || subscription.status === 'Cancelled' || subscription.status === 'Expired') {
      this.leave(this.service.subscribe(plan.code));

      return;
    }

    const losing = plan.maxChannels < (this.usage.value()?.channelsInUse ?? 0);
    this.feedback
      .confirm({
        title: `Mudar para o ${plan.name}?`,
        message: losing
          ? `O ${plan.name} comporta ${plan.maxChannels} ${plan.maxChannels === 1 ? 'canal' : 'canais'}, e você usa ${this.usage.value()!.channelsInUse}. Os mais novos serão pausados. A diferença de preço entra na próxima fatura.`
          : 'A diferença de preço, proporcional aos dias que faltam, entra na próxima fatura.',
        action: 'Mudar de plano',
      })
      .pipe(
        switchMap(() => {
          this.busy.set(true);

          return this.service.change(plan.code);
        }),
      )
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.feedback.say('Mudança pedida. O plano novo aparece aqui assim que o pagamento for confirmado.');
        },
        error: (failure: unknown) => this.fail(failure),
      });
  }

  protected cancel(): void {
    const subscription = this.subscription();

    if (!subscription) {
      return;
    }

    this.feedback
      .confirm({
        title: 'Cancelar a assinatura?',
        message: `${describeSubscription({ ...subscription, status: 'Cancelled' }).detail} Depois disso, os canais são desativados.`,
        action: 'Cancelar assinatura',
      })
      .pipe(
        switchMap(() => {
          this.busy.set(true);

          return this.service.cancel();
        }),
        switchMap(() => this.session.loadProfile()),
      )
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.feedback.say('Assinatura cancelada.');
        },
        error: (failure: unknown) => this.fail(failure),
      });
  }

  protected updateCard(): void {
    this.leave(this.service.billingPortal());
  }

  protected actionFor(plan: Plan): string | null {
    const subscription = this.subscription();

    if (plan.priceMonthly === 0 || (plan.code === subscription?.planCode && ['Trialing', 'Active', 'PastDue'].includes(subscription.status))) {
      return null;
    }

    return subscription && this.isPaid() && subscription.status !== 'Cancelled' ? 'Mudar para este' : 'Assinar';
  }

  /** Sai para o Stripe. */
  private leave(url: Observable<string>): void {
    this.busy.set(true);
    url.subscribe({
      next: (address) => this.document.location.assign(address),
      error: (failure: unknown) => this.fail(failure),
    });
  }

  private fail(failure: unknown): void {
    this.busy.set(false);
    this.feedback.fail(failure);
  }
}
