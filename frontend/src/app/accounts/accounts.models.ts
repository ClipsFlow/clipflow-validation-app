export type PlatformSlug = 'youtube' | 'tiktok' | 'instagram';
export type AccountStatus = 'Active' | 'NeedsReconnection' | 'Revoked';

export interface Platform {
  platform: PlatformSlug;
  displayName: string;
  available: boolean;
  requirements: string[];
}

export interface SocialAccount {
  id: string;
  platform: PlatformSlug;
  displayName: string;
  externalAccountId: string;
  connectedAt: string;
  status: AccountStatus;
  maxClipsPerVod: number;
}

export interface Disconnected {
  revokedOnPlatform: boolean;
  cancelledPublications: number;
}
