

export interface IUserIntegrationsBybit {
  name?: string;
  apiKey: string;
  apiSecret: string;
  useTestnet?: boolean;
  demoTrading?: boolean;
  user?: object;
}

export enum UserIntegrationTypeEnum {
    deribit = 'DERIBIT',
    deribitTestnet = 'DERIBIT-TESTNET',
    bybit = 'BYBIT',
    bybitTestnet = 'BYBIT-TESTNET',
}

export interface IUserIntegrations {
  _id?: string;
  userId?: string;
  integrationId?: string;
  integrationData: {
    name: string;
    clientId: string;
    clientSecret: string;
    useTestnet: boolean;
  };
  status?: string;
  isEnabled?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  type: UserIntegrationTypeEnum;
}

export const UserIntegrationsStatusEnum = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
  ERROR: 'ERROR',
};
