import { MeSubscription } from '../core/auth/auth.models';
import { StatusTone } from '../core/ui/status';

const DAY = 86_400_000;

export function daysUntil(instant: string, now = Date.now()): number {
  return Math.max(0, Math.ceil((new Date(instant).getTime() - now) / DAY));
}

/** A assinatura em palavras. O prazo do teste é o que evita a cobrança-surpresa. */
export function describeSubscription(
  subscription: MeSubscription,
  now = Date.now(),
): { label: string; tone: StatusTone; detail: string } {
  const end = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }).format(new Date(subscription.currentPeriodEnd));

  switch (subscription.status) {
    case 'Trialing': {
      const days = daysUntil(subscription.currentPeriodEnd, now);
      const left = days === 0 ? 'termina hoje' : days === 1 ? 'falta 1 dia' : `faltam ${days} dias`;

      return { label: `Teste, ${left}`, tone: 'wait', detail: `A primeira cobrança é em ${end}. Cancele antes para não ser cobrado.` };
    }
    case 'Active':
      return { label: 'Ativo', tone: 'ok', detail: `Renova em ${end}.` };
    case 'PastDue':
      return {
        label: 'Pagamento recusado',
        tone: 'fail',
        detail: 'Atualize o cartão para o monitoramento não parar.',
      };
    case 'Cancelled':
      return { label: 'Cancelado', tone: 'off', detail: `Você usa normalmente até ${end}.` };
    case 'Expired':
      return { label: 'Encerrado', tone: 'off', detail: `Terminou em ${end}.` };
  }
}
