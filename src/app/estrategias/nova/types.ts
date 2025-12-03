import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

// Types aligned with API response (DERIBIT/BYBIT)
interface StrategyOptionData {
  instrument_name?: string;
  ask_price?: number;
  mark_price?: number;
  last?: number;
  // BYBIT specific nested price filter
  priceFilter?: {
    minPrice?: string;
  };
  displayName?: string;
  [key: string]: unknown;
}

interface StrategyOptionParsed {
  strike?: number | string;
  expiryTimestamp?: number; // milliseconds
  optionType?: string; // 'P' | 'C' | 'PUT' | 'CALL'
  mark_price?: number;
  bid_price?: number;
  ask_price?: number;
}

interface StrategyOption {
  _id: string;
  data: StrategyOptionData;
  source: 'DERIBIT' | 'BYBIT' | string;
  parsed?: StrategyOptionParsed;
  action?: 'SELL' | 'BUY' | string;
}

export interface StrategyPair {
  shortOption: StrategyOption;
  longOption: StrategyOption;
  strategy?: string;
  optionType?: 'PUT' | 'CALL' | string;
  weeksBetween?: number;
  cost?: number;
  numberOfRolls?: number;
  riskReward?: {
    maxProfit?: number;
    maxLoss?: number;
    netDebit?: number;
  };
}

export interface StrategyFormState {
  selectedType: IOptionStrategiesTypes | null;

  // TRAVA_HORIZONTAL
  maxExpiration: string;
  contractQuantity: string;
  maxStructuralRiskUsd: string;
  optionType: 'PUT' | 'CALL';
  onlyCurrentStrike: boolean;
  maxStrikeSoldPut: string;
  minWeeksBetweenExpirations: string;

  // Rolling configuration (separate step)
  rolling: {
    // TRAVA_HORIZONTAL
    mode: 'AUTOMATIC' | 'MANUAL';
    frequency?: 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
    valueUsd?: number;
    sendMessage: boolean;
    isPartial: boolean;
    partialPercentage?: number;
    minDaysBeforeExpiration?: number;
  };

  selectedPair: StrategyPair | object;
  selectedIntegrationId: string | null;
  selectedIntegrationType: UserIntegrationTypeEnum | null;
}
