export interface IUserIntegrationsLNMarkets {
  name?: string;
  apiKey: string;
  apiSecret: string;
  apiPassphrase: string;
}

export interface IUserIntegrations {
  _id?: string;
  userId?: string;
  integrationId?: string;
  integrationData?: IUserIntegrationsLNMarkets;
  status?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const UserIntegrationsStatusEnum = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
  ERROR: 'ERROR',
};
