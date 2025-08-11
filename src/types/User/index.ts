export interface IUser {
  _id?: string;
  name?: string;
  email?: string;
  password?: string;
  avatar?: string;
  isActive?: boolean;
  lastAccess?: Date;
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
  subscription?: {
    currentPlan?: string;
    status?: string;
    stripeCustomerId?: string;
    isTrialing?: boolean;
    trialEndsAt?: Date;
    subscriptionEndsAt?: Date;
    lastBillingDate?: Date;
    nextBillingDate?: Date;
    coupon?: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSubscriptionStatusEnum = {
  ACTIVE: 'ACTIVE',
  TRIALING: 'TRIALING',
  PAST_DUE: 'PAST_DUE',
  CANCELED: 'CANCELED',
  UNPAID: 'UNPAID',
  INACTIVE: 'INACTIVE',
};
