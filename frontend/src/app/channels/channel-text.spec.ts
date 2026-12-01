import { describeChannel, describeScore } from './channel-text';
import { Channel } from './channels.models';

const channel = (overrides: Partial<Channel>): Channel => ({
  id: '1',
  platform: 'YouTube',
  handle: '@canal',
  externalChannelId: 'UC1',
  status: 'Active',
  disabledReason: null,
  addedAt: '2026-11-01T00:00:00Z',
  lastCheckedAt: '2026-11-30T00:00:00Z',
  nextCheckAt: '2026-11-30T01:00:00Z',
  requiresApproval: false,
  minViralityScore: 60,
  framing: 'CenterCrop',
  detectedVodCount: 0,
  ...overrides,
});

describe('describeChannel', () => {
  it('canal nunca checado não aparece como monitorando', () =>
    expect(describeChannel(channel({ lastCheckedAt: null })).label).toBe('Aguardando a primeira checagem'));

  it.each([
    ['SubscriptionInactive', 'assinatura'],
    ['PlanLimitExceeded', 'plano'],
    ['PermanentFailure', 'Cadastre de novo'],
  ] as const)('desativado por %s diz o motivo', (disabledReason, text) => {
    const state = describeChannel(channel({ status: 'Disabled', disabledReason }));

    expect(state.label).toBe('Desativado');
    expect(state.detail).toContain(text);
  });

  it.each(['Pending', 'Active', 'Paused', 'Error', 'Disabled'] as const)('%s não aparece com o nome interno', (status) =>
    expect(describeChannel(channel({ status })).label).not.toBe(status));
});

describe('describeScore', () => {
  it('explica o efeito nos extremos', () => {
    expect(describeScore(0)).toContain('Todo trecho');
    expect(describeScore(90)).toContain('podem não render nenhum');
  });
});
