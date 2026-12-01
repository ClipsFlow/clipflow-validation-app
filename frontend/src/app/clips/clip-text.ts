import { StatusTone } from '../core/ui/status';
import { Clip, Publication, VodRow } from './clips.models';

// O Distribution nomeia a rede no evento; a API de contas, pelo slug.
const NETWORKS: Record<string, string> = {
  YouTubeShorts: 'YouTube',
  youtube: 'YouTube',
  TikTok: 'TikTok',
  tiktok: 'TikTok',
  InstagramReels: 'Instagram',
  instagram: 'Instagram',
};

export function networkName(platform: string): string {
  return NETWORKS[platform] ?? platform;
}

export function isExpired(clip: Clip, now = Date.now()): boolean {
  return clip.expiresAt !== null && new Date(clip.expiresAt).getTime() <= now;
}

/** Espera o usuário, e ainda dá tempo de decidir. */
export function isAwaitingDecision(clip: Clip, now = Date.now()): boolean {
  return clip.status === 'PendingApproval' && (clip.approvalDeadline === null || new Date(clip.approvalDeadline).getTime() > now);
}

/** O que o clipe está esperando — nunca o nome interno do estado. */
export function describeClip(clip: Clip, now = Date.now()): { label: string; tone: StatusTone } {
  const published = clip.publications.filter((p) => p.status === 'Published').length;
  const failed = clip.publications.length - published;

  switch (clip.status) {
    case 'Draft':
    case 'Rendering':
      return { label: 'Cortando', tone: 'run' };
    case 'Failed':
      return { label: 'Corte falhou', tone: 'fail' };
    case 'Rejected':
      return { label: 'Reprovado', tone: 'off' };
    case 'PendingApproval':
      return isAwaitingDecision(clip, now) ? { label: 'Esperando você', tone: 'wait' } : { label: 'Expirou sem revisão', tone: 'off' };
    default:
      break;
  }

  if (published > 0 && failed > 0) {
    return { label: `Publicado em ${published} de ${clip.publications.length}`, tone: 'wait' };
  }

  if (published > 0) {
    return { label: 'Publicado', tone: 'ok' };
  }

  if (failed > 0) {
    return { label: 'Não publicado', tone: 'fail' };
  }

  if (isExpired(clip, now)) {
    return { label: 'Expirado', tone: 'off' };
  }

  return { label: clip.status === 'Approved' ? 'Aprovado, publicando' : 'Pronto, publicando', tone: 'run' };
}

/**
 * De onde vem a imagem (ADR-0021): do storage enquanto o clipe existe nele; depois,
 * do post publicado; sem nenhum dos dois, não há imagem — e a tela diz isso em vez
 * de mostrar uma quebrada.
 */
export function thumbnailOf(clip: Clip, now = Date.now()): string | null {
  if (clip.thumbnailUrl && !isExpired(clip, now)) {
    return clip.thumbnailUrl;
  }

  return clip.publications.find((p: Publication) => p.thumbnailUrl)?.thumbnailUrl ?? null;
}

export const VOD_STEPS = ['Baixar', 'Transcrever', 'Encontrar trechos', 'Cortar', 'Escrever'];

export interface VodState {
  /** Quantas etapas terminaram. */
  done: number;
  label: string;
  tone: StatusTone;
  detail: string;
  finished: boolean;
}

export function describeVod(row: VodRow): VodState {
  const progress = row.progress;

  if (row.vod.downloadFailedReason) {
    return { done: 0, label: 'Download falhou', tone: 'fail', detail: row.vod.downloadFailedReason, finished: true };
  }

  if (!progress) {
    return { done: 0, label: 'Baixando o vídeo', tone: 'run', detail: '', finished: false };
  }

  switch (progress.stage) {
    case 'Queued':
      return { done: 1, label: 'Na fila para transcrever', tone: 'run', detail: '', finished: false };
    case 'Transcribing':
      return { done: 1, label: 'Transcrevendo', tone: 'run', detail: '', finished: false };
    case 'DetectingHighlights':
      return { done: 2, label: 'Procurando os melhores trechos', tone: 'run', detail: '', finished: false };
    case 'Cutting':
      return {
        done: 3,
        label: 'Cortando',
        tone: 'run',
        detail: progress.clipCount > 0 ? `${progress.clipsReady} de ${progress.clipCount} clipes` : '',
        finished: false,
      };
    case 'GeneratingMetadata':
      return { done: 4, label: 'Escrevendo títulos e descrições', tone: 'run', detail: '', finished: false };
    case 'Completed':
      return progress.clipCount > 0
        ? { done: 5, label: progress.clipCount === 1 ? '1 clipe' : `${progress.clipCount} clipes`, tone: 'ok', detail: '', finished: true }
        : {
            done: 5,
            label: 'Nenhum clipe',
            tone: 'off',
            detail: 'Nenhum trecho atingiu a nota mínima do canal.',
            finished: true,
          };
    case 'Failed':
      return progress.willRetry
        ? { done: 1, label: 'Falhou, tentando de novo', tone: 'wait', detail: '', finished: false }
        : { done: 1, label: 'Não foi possível processar', tone: 'fail', detail: 'As tentativas se esgotaram. O vídeo não será processado de novo.', finished: true };
    case 'Cancelled':
      return { done: 1, label: 'Cancelado', tone: 'off', detail: '', finished: true };
  }
}
