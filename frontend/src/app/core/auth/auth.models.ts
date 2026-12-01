export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export type SubscriptionStatus = 'Trialing' | 'Active' | 'PastDue' | 'Cancelled' | 'Expired';

export interface MeSubscription {
  planCode: string;
  planName: string;
  status: SubscriptionStatus;
  currentPeriodEnd: string;
  maxChannels: number;
  maxVodsPerMonth: number;
  maxClipsPerVod: number;
}

export interface Me {
  id: string;
  email: string;
  emailConfirmed: boolean;
  subscription: MeSubscription | null;
}
