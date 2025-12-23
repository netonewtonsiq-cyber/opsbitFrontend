import IUserOptionStrategiesTravaHorizontalData from './strategies/TravaHorizontal';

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

export const UserOptionStrategiesStatusEnum = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
  ERROR: 'ERROR',
};

export interface IUserOptionStrategiesBalance {
  instrument_name: string;
  amount: number; // Net position: positive = long, negative = short, 0 = flat
}

export interface IRollingProfit {
  _id?: string;
  rollNumber: number;
  rollDate: Date;
  instrument_name: string;
  amount: number;
  profit: number;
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
  balance?: IUserOptionStrategiesBalance[];
  profits?: IRollingProfit[];
  lastRollDate?: Date;
  status?: string;
  initialCost?: number;
  currentCost?: number;
  riskMax?: number;
  currentProfit?: number;
  currentRisk?: number;
  maxRolls?: number;
  currentRolls?: number;
  isEnabled?: boolean;
  isActive?: boolean;
  differentStrikeConfiguration?: {
      instrumentName: string;
      isActive: boolean;
  }
  inactivationReason?: string;
  automaticModeDisabledReason?: string;
  isRolling?: boolean;
  isRollingByCombo?: boolean;
  isRollingInOrphanLegCondition?: boolean;
  afterRollingConditions?: {
      disableDifferentStrikeConfiguration: boolean;
      disableAutomaticMode: boolean;
      disableAutomaticModeReason: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}
