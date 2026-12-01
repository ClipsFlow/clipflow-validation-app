export type ChannelStatus = 'Pending' | 'Active' | 'Paused' | 'Error' | 'Disabled';
export type DisabledReason = 'SubscriptionInactive' | 'PlanLimitExceeded' | 'PermanentFailure';
export type Framing = 'CenterCrop' | 'BlurredPadding';

export interface Channel {
  id: string;
  platform: string;
  handle: string;
  externalChannelId: string;
  status: ChannelStatus;
  disabledReason: DisabledReason | null;
  addedAt: string;
  lastCheckedAt: string | null;
  nextCheckAt: string;
  requiresApproval: boolean;
  minViralityScore: number;
  framing: Framing;
  detectedVodCount: number;
}

export interface PlanUsage {
  maxChannels: number;
  channelsInUse: number;
}

export interface ChannelPage {
  items: Channel[];
  page: number;
  pageSize: number;
  totalCount: number;
  plan: PlanUsage;
}

export interface ChannelSettings {
  requiresApproval?: boolean;
  minViralityScore?: number;
  framing?: Framing;
}

export interface NewChannel extends Required<ChannelSettings> {
  platform: 'YouTube';
  channel: string;
  backfillCount: number;
}

export interface ChannelCreated {
  channel: Channel;
  backfillRequested: number;
  backfillQueued: number;
}
