export type Platform = 'YouTube' | 'TikTok' | 'Instagram';
export type ClipStatus = 'Pending' | 'Processing' | 'Ready' | 'Published' | 'Failed';
export type ChannelStatus = 'Active' | 'Inactive' | 'Pending';

export interface User {
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface Channel {
  id: string;
  platform: Platform;
  name: string;
  externalId: string;
  status: ChannelStatus;
  connectedAt: string;
}

export interface Clip {
  id: string;
  channelId: string;
  title: string;
  description?: string;
  tags?: string;
  sourceVideoUrl: string;
  clipFileUrl?: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  status: ClipStatus;
  externalVideoUrl?: string;
  createdAt: string;
  publishedAt?: string;
}

export interface UploadJob {
  id: string;
  clipId: string;
  platform: Platform;
  status: ClipStatus;
  progressMessage?: string;
  progressPercent: number;
  createdAt: string;
  completedAt?: string;
}

export interface DashboardStats {
  totalChannels: number;
  totalClips: number;
  publishedClips: number;
  pendingClips: number;
  tikTokConnected: number;
  youTubeConnected: number;
  instagramConnected: number;
  recentActivity: RecentActivity[];
}

export interface RecentActivity {
  description: string;
  timestamp: string;
  type: string;
}

export interface LoginResponse {
  token: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface OAuthInitResponse {
  authUrl: string;
  state: string;
}
