import { StatusTone } from '../core/ui/status';
import { Channel, Framing } from './channels.models';

/** O estado do canal em palavras, e por quê. Nenhum estado aparece cru. */
export function describeChannel(channel: Channel): { label: string; tone: StatusTone; detail: string } {
  switch (channel.status) {
    case 'Active':
      return channel.lastCheckedAt
        ? { label: 'Monitorando', tone: 'ok', detail: '' }
        : { label: 'Aguardando a primeira checagem', tone: 'run', detail: '' };
    case 'Pending':
      return { label: 'Aguardando assinatura', tone: 'wait', detail: 'O monitoramento começa quando a assinatura for ativada.' };
    case 'Paused':
      return { label: 'Pausado', tone: 'off', detail: 'Vídeos novos não são detectados enquanto o canal está pausado.' };
    case 'Error':
      return { label: 'Com falha', tone: 'fail', detail: 'A última checagem falhou. O ClipFlow tenta de novo sozinho.' };
    case 'Disabled':
      return { label: 'Desativado', tone: 'fail', detail: disabledDetail(channel) };
  }
}

function disabledDetail(channel: Channel): string {
  switch (channel.disabledReason) {
    case 'SubscriptionInactive':
      return 'A assinatura terminou. O canal volta sozinho quando uma nova assinatura for ativada.';
    case 'PlanLimitExceeded':
      return 'O plano atual não comporta este canal. Mude de plano ou pause outro canal.';
    case 'PermanentFailure':
      return 'A plataforma recusou o canal seguidas vezes: ele pode ter sido removido ou renomeado. Cadastre de novo com o endereço atual.';
    default:
      return 'O canal foi desativado pelo sistema.';
  }
}

export const FRAMINGS: { value: Framing; label: string; effect: string }[] = [
  { value: 'CenterCrop', label: 'Corte central', effect: 'O meio da imagem ocupa a tela. O que está nas laterais fica de fora.' },
  { value: 'BlurredPadding', label: 'Fundo desfocado', effect: 'A imagem inteira aparece, com ela mesma desfocada em cima e embaixo.' },
];

/** O efeito da nota mínima, em vez de só o número. */
export function describeScore(score: number): string {
  if (score === 0) {
    return 'Todo trecho encontrado vira clipe.';
  }

  if (score < 50) {
    return 'Quase todo trecho encontrado vira clipe.';
  }

  if (score < 75) {
    return 'Só os trechos bons viram clipe.';
  }

  return 'Só os melhores trechos viram clipe. Alguns vídeos podem não render nenhum.';
}
