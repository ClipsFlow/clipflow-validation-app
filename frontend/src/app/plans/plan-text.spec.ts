import { MeSubscription } from '../core/auth/auth.models';
import { daysUntil, describeSubscription } from './plan-text';

const NOW = Date.parse('2026-11-30T12:00:00Z');
const subscription = (overrides: Partial<MeSubscription>): MeSubscription => ({
  planCode: 'pro',
  planName: 'Pro',
  status: 'Active',
  currentPeriodEnd: '2026-12-05T12:00:00Z',
  maxChannels: 3,
  maxVodsPerMonth: 30,
  maxClipsPerVod: 10,
  ...overrides,
});

describe('describeSubscription', () => {
  it('o teste mostra quantos dias faltam e quando cobra', () => {
    const state = describeSubscription(subscription({ status: 'Trialing' }), NOW);

    expect(state.label).toBe('Teste, faltam 5 dias');
    expect(state.detail).toContain('5 de dezembro');
  });

  it('último dia do teste', () =>
    expect(describeSubscription(subscription({ status: 'Trialing', currentPeriodEnd: '2026-11-30T12:00:00Z' }), NOW).label).toBe(
      'Teste, termina hoje',
    ));

  it('pagamento recusado aponta o cartão', () =>
    expect(describeSubscription(subscription({ status: 'PastDue' }), NOW).detail).toContain('cartão'));

  it('cancelada dentro do período diz até quando vale', () =>
    expect(describeSubscription(subscription({ status: 'Cancelled' }), NOW).detail).toContain('até 5 de dezembro'));
});

describe('daysUntil', () => {
  it('arredonda para cima e não fica negativo', () => {
    expect(daysUntil('2026-11-30T13:00:00Z', NOW)).toBe(1);
    expect(daysUntil('2026-11-01T00:00:00Z', NOW)).toBe(0);
  });
});
