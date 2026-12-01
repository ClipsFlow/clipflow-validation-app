export type ClipStatus = 'Draft' | 'Rendering' | 'Ready' | 'Failed' | 'PendingApproval' | 'Approved' | 'Rejected';

export interface Publication {
  platform: string;
  status: 'Published' | 'Failed';
  postUrl: string | null;
  updatedAt: string;
  thumbnailUrl: string | null;
}

export interface Clip {
  id: string;
  vodId: string;
  status: ClipStatus;
  title: string | null;
  description: string | null;
  startSeconds: number;
  durationSeconds: number;
  viralityScore: number;
  thumbnailUrl: string | null;
  createdAt: string;
  /** Quando o arquivo sai do storage; nulo enquanto não há arquivo. */
  expiresAt: string | null;
  /** Até quando pode ser aprovado: antes do arquivo, para sobrar tempo de publicar. */
  approvalDeadline: string | null;
  publications: Publication[];
}

export interface ClipFilter {
  status?: ClipStatus;
  /** Só os que esperam o usuário e ainda estão no prazo. */
  awaitingDecision?: true;
}

export interface ClipPage {
  items: Clip[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export type VodStage = 'Queued' | 'Transcribing' | 'DetectingHighlights' | 'Cutting' | 'GeneratingMetadata' | 'Completed' | 'Failed' | 'Cancelled';

/** A clipagem de um vídeo (Clipping). */
export interface VodProgress {
  vodId: string;
  stage: VodStage;
  willRetry: boolean;
  durationSeconds: number;
  clipCount: number;
  clipsReady: number;
  queuedAt: string;
  finishedAt: string | null;
}

/** Um vídeo detectado (Monitoring): o título e a origem, que o Clipping não tem. */
export interface DetectedVod {
  id: string;
  channelId: string;
  channelHandle: string;
  title: string;
  url: string;
  durationSeconds: number;
  publishedAt: string;
  detectedAt: string;
  downloadFailedReason: string | null;
}

/** As duas fontes juntas. */
export interface VodRow {
  vod: DetectedVod;
  progress: VodProgress | null;
}
