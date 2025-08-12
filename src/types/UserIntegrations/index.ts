export interface IUserIntegrationsLNMarkets {
  name?: string;
  apiKey: string;
  apiSecret: string;
  apiPassphrase: string;
  useTestnet?: boolean;
  user?: {
    uid?: string;
    role?: string;
    balance?: number;
    username?: string;
    login?: string;
    synthetic_usd_balance?: number;
    linkingpublickey?: string;
    show_leaderboard?: boolean;
    email?: string;
    email_confirmed?: boolean;
    use_taproot_addresses?: boolean;
    account_type?: string;
    auto_withdraw_enabled?: boolean;
    auto_withdraw_lightning_address?: string;
    totp_enabled?: boolean;
    webauthn_enabled?: boolean;
    fee_tier?: number;
  };
}

export interface IUserIntegrations {
  _id?: string;
  userId?: string;
  integrationId?: string;
  integrationData?: IUserIntegrationsLNMarkets;
  status?: string;
  isEnabled?: boolean;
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
