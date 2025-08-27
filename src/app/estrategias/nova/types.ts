import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';

export interface StrategyFormState {
  selectedType: IOptionStrategiesTypes | null;

  // TRAVA_HORIZONTAL
  maxExpiration: string;
  contractQuantity: string;
  maxStructuralRiskUsd: string;
  optionType: 'PUT' | 'CALL';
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

  selectedOptions: {
    // TRAVA_HORIZONTAL
    shortOptionId: string | null;
    longOptionId: string | null;

    selectedIntegrationId: string | null;
  };
}
