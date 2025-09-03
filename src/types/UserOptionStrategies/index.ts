export enum RollingModeEnum {
  AUTOMATIC = 'AUTOMATIC',
  MANUAL = 'MANUAL',
}

export enum RollingFrequencyEnum {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  BIWEEKLY = 'BIWEEKLY',
  MONTHLY = 'MONTHLY',
}

export interface IUserOptionStrategiesTravaHorizontalData {
  maxExpiration?: string;

  // Quantidade de contratos (varia em 0,1)
  contractQuantity?: number; // Decimal value, varies by 0.1

  // Risco estrutural máximo (em USD)
  maxStructuralRiskUsd?: number;

  // Put ou call?
  optionType?: 'PUT' | 'CALL';

  // Strike máximo da put vendida
  maxStrikeSoldPut?: number;

  // Quantidade mínima de semanas entre os vencimentos
  minWeeksBetweenExpirations?: number;

  userIntegrationId?: string;

  rolling: {
    mode?: RollingModeEnum;
    frequency?: RollingFrequencyEnum;
    valueUsd?: number;
    sendMessage?: boolean;
    minDaysBeforeExpiration?: number;
    isPartial?: boolean;
  };
}

export interface IUserOptionStrategies {
  _id?: string;
  userId?: string;
  optionStrategyTypeId?: string;
  userIntegrationId?: string;
  integrationData?: {
    instrument_name?: string;
    amount?: number;
    contracts?: number;
    type?:
      | 'limit'
      | 'stop_limit'
      | 'take_limit'
      | 'market'
      | 'stop_market'
      | 'take_market'
      | 'market_limit'
      | 'trailing_stop';
    label?: string;
    price?: number;
    time_in_force?: 'good_til_day' | 'good_til_cancelled' | 'fill_or_kill' | 'immediate_or_cancel';
    display_amount?: number;
    postOnly?: boolean;
    reject_post_only?: boolean;
    reduce_only?: boolean;
    trigger_price?: number;
    trigger_offset?: number;
    trigger?: 'index_price' | 'mark_price' | 'last_price';
    advanced?: 'usd' | 'implv';
    mmp?: boolean;
    valid_until: number; //timestamp
    linked_order_type: 'one_triggers_other' | 'one_cancels_other' | 'one_triggers_one_cancels_other';
    trigger_fill_condition?: 'first_hit' | 'complete_fill' | 'incremental';
    otoco_config?: object[];
  };
  optionStrategyData?: IUserOptionStrategiesTravaHorizontalData;
  status?: string;
  isEnabled?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const UserOptionStrategiesStatusEnum = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
  ERROR: 'ERROR',
};
