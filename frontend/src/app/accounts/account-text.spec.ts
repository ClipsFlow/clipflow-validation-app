import { describeConnected, describeConnectError } from './account-text';

describe('volta da conexão', () => {
  it('conta pessoal do Instagram explica o que fazer', () =>
    expect(describeConnectError('instagram', 'professional_account_required')).toContain('conta profissional'));

  it('motivo desconhecido não aparece cru', () => {
    const text = describeConnectError('tiktok', 'invalid_grant_xyz');

    expect(text).not.toContain('xyz');
    expect(text).toContain('TikTok');
  });

  it('plataforma desconhecida na URL não vira texto na tela', () => {
    expect(describeConnectError('<script>', 'denied')).not.toContain('<script>');
    expect(describeConnected('<script>')).not.toContain('<script>');
  });
});
