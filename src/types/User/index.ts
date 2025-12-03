export interface IUser {
  _id?: string;
  name?: string;
  email?: string;
  firstAccess?: Date;
  recoveryCode?: {
    code?: string;
    expiresAt?: Date;
  };
  '2fa'?: {
    code?: string;
    expiresAt?: Date;
  };
  preferences?: {
    home: {
      quickAccess: string[];
    };
    language: string;
    currency: string;
  };
  trial?: {
    isTrialing?: boolean;
    trialStartsAt?: Date;
    trialEndsAt?: Date;
  };
  subscription?: {
    planId?: string;
    couponId?: string;
    isActive?: boolean;
    isTrialing?: boolean;
    trialEndsAt?: Date;
    subscriptionEndsAt?: Date;
    lastBillingDate?: Date;
    nextBillingDate?: Date;
  };

  margins: {
    'DERIBIT': {
      userIntegrationId: string;
      maintenanceMargin: number;
      balance: number;
    }
    'BYBIT': {
      userIntegrationId: string;
      maintenanceMargin: number;
      balance: number;
    }
  }
}
