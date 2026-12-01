import { describeClip, describeVod, isAwaitingDecision, thumbnailOf } from './clip-text';
import { Clip, Publication, VodProgress, VodRow } from './clips.models';

const NOW = Date.parse('2026-11-30T12:00:00Z');
const clip = (overrides: Partial<Clip> = {}): Clip => ({
  id: 'c',
  vodId: 'v',
  status: 'Ready',
  title: 'Título',
  description: null,
  startSeconds: 0,
  durationSeconds: 30,
  viralityScore: 90,
  thumbnailUrl: 'https://storage/thumb.jpg',
  createdAt: '2026-11-29T12:00:00Z',
  expiresAt: '2026-12-04T12:00:00Z',
  approvalDeadline: null,
  publications: [],
  ...overrides,
});
const publication = (status: Publication['status'], thumbnailUrl: string | null = null): Publication => ({
  platform: 'YouTubeShorts',
  status,
  postUrl: status === 'Published' ? 'https://youtube.com/shorts/1' : null,
  updatedAt: '2026-11-30T00:00:00Z',
  thumbnailUrl,
});
const row = (progress: Partial<VodProgress> | null, downloadFailedReason: string | null = null): VodRow => ({
  vod: {
    id: 'v',
    channelId: 'ch',
    channelHandle: '@canal',
    title: 'Live',
    url: 'https://youtu.be/1',
    durationSeconds: 7200,
    publishedAt: '2026-11-30T00:00:00Z',
    detectedAt: '2026-11-30T00:00:00Z',
    downloadFailedReason,
  },
  progress:
    progress === null
      ? null
      : {
          vodId: 'v',
          stage: 'Queued',
          willRetry: false,
          durationSeconds: 7200,
          clipCount: 0,
          clipsReady: 0,
          queuedAt: '2026-11-30T00:00:00Z',
          finishedAt: null,
          ...progress,
        },
});

describe('describeClip', () => {
  it('publicação parcial aparece como parcial, não como sucesso nem falha', () =>
    expect(describeClip(clip({ publications: [publication('Published'), publication('Failed')] }), NOW).label).toBe('Publicado em 1 de 2'));

  it('esperando aprovação depois do prazo expirou', () => {
    const pending = clip({ status: 'PendingApproval', approvalDeadline: '2026-11-30T11:00:00Z' });

    expect(isAwaitingDecision(pending, NOW)).toBe(false);
    expect(describeClip(pending, NOW).label).toBe('Expirou sem revisão');
  });

  it('clipe de canal automático não aparece como esperando', () => expect(describeClip(clip(), NOW).label).toBe('Pronto, publicando'));

  it('reprovado é final', () => expect(describeClip(clip({ status: 'Rejected' }), NOW).label).toBe('Reprovado'));
});

describe('thumbnailOf', () => {
  it('no prazo, vem do storage', () => expect(thumbnailOf(clip(), NOW)).toBe('https://storage/thumb.jpg'));

  it('expirado e publicado, vem do post', () =>
    expect(
      thumbnailOf(clip({ expiresAt: '2026-11-30T11:00:00Z', publications: [publication('Published', 'https://i.ytimg.com/1.jpg')] }), NOW),
    ).toBe('https://i.ytimg.com/1.jpg'));

  it('expirado sem post não mostra imagem quebrada', () =>
    expect(thumbnailOf(clip({ expiresAt: '2026-11-30T11:00:00Z' }), NOW)).toBeNull());
});

describe('describeVod', () => {
  it('sem notícia da clipagem, está baixando', () => expect(describeVod(row(null)).label).toBe('Baixando o vídeo'));

  it('nenhum clipe é resultado, não erro', () => {
    const state = describeVod(row({ stage: 'Completed', clipCount: 0 }));

    expect(state.tone).not.toBe('fail');
    expect(state.detail).toContain('nota mínima');
  });

  it('falha com retry pela frente não é definitiva', () => {
    expect(describeVod(row({ stage: 'Failed', willRetry: true })).finished).toBe(false);
    expect(describeVod(row({ stage: 'Failed', willRetry: false })).finished).toBe(true);
  });

  it('download que falhou diz o motivo', () => expect(describeVod(row(null, 'O vídeo é privado.')).detail).toBe('O vídeo é privado.'));
});
