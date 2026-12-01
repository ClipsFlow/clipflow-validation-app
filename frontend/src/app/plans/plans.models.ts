export interface Plan {
  code: string;
  name: string;
  priceMonthly: number;
  currency: string;
  maxChannels: number;
  maxVodsPerMonth: number;
  maxClipsPerVod: number;
}

/** O uso do mês contra os limites (Monitoring). */
export interface PlanConsumption {
  maxChannels: number;
  channelsInUse: number;
  maxVodsPerMonth: number;
  vodsThisMonth: number;
}

export interface Cancellation {
  status: string;
  accessUntil: string;
}
