import { StatusTone } from '../core/ui/status';
import { AccountStatus, PlatformSlug } from './accounts.models';

export const ACCOUNT_STATUS: Record<AccountStatus, { label: string; tone: StatusTone; detail: string }> = {
  Active: { label: 'Conectada', tone: 'ok', detail: '' },
  NeedsReconnection: {
    label: 'Precisa reconectar',
    tone: 'fail',
    detail: 'A rede não aceita mais o acesso. Nada é publicado aqui até você reconectar.',
  },
  Revoked: { label: 'Desconectada', tone: 'off', detail: '' },
};

const NAMES: Record<PlatformSlug, string> = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram' };

/** A volta da autorização: o callback traz um motivo de vocabulário fechado (CF-111). */
export function describeConnectError(platform: string, reason: string): string {
  const name = NAMES[platform as PlatformSlug] ?? 'A rede';

  switch (reason) {
    case 'denied':
      return `A conexão com ${name} não foi autorizada.`;
    case 'expired':
      return 'A autorização demorou demais ou já foi usada. Comece a conexão de novo.';
    case 'unavailable':
      return `${name} não respondeu. Tente de novo em alguns minutos.`;
    case 'offline_access_required':
      return `${name} não concedeu o acesso contínuo. Conecte de novo e aceite todas as permissões.`;
    case 'professional_account_required':
      return 'O Instagram só permite publicar em conta profissional (Empresa ou Criador de conteúdo). Mude o tipo da conta no aplicativo do Instagram e conecte de novo.';
    case 'not_available':
      return `${name} ainda não está disponível para conexão.`;
    default:
      return `${name} recusou a conexão. Tente de novo.`;
  }
}

export function describeConnected(platform: string): string {
  return `${NAMES[platform as PlatformSlug] ?? 'Conta'}: conta conectada.`;
}

/** Onde o usuário revoga pelo lado da rede, quando ela não tem API para isso. */
export const REVOKE_HELP: Record<PlatformSlug, string> = {
  youtube: 'Remova também o acesso do ClipFlow em myaccount.google.com/permissions.',
  tiktok: 'Remova também o ClipFlow em Configurações, Segurança e permissões, no aplicativo do TikTok.',
  instagram: 'Remova também o ClipFlow em Configurações, Apps e sites, no aplicativo do Instagram.',
};
