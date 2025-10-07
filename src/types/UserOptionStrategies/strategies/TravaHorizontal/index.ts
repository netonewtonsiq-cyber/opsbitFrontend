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
  // Vencimento máximo (da put comprada) - serão os meses da Deribit ou bybit
  maxExpiration?: number; // meses

  // Quantidade de contratos (varia em 0,1)
  contractQuantity?: number; // Decimal value, varies by 0.1

  // Risco estrutural máximo (em USD)
  maxStructuralRiskUsd?: number;

  // Put ou call?
  optionType?: 'PUT' | 'CALL';

  // Apenas strike atual
  onlyCurrentStrike?: boolean;

  // Strike máximo da put vendida
  maxStrikeSoldPut?: number;

  // Quantidade mínima de semanas entre os vencimentos
  minWeeksBetweenExpirations?: number;

  // Selected options for strategy execution
  selectedOptions?: {
    longOptionId?: string;
    shortOptionId?: string;
  };

  // Selected pair of options with full data
  selectedPair?: {
    longOption?: {
      parsed?: {
        bid_price?: number;
        ask_price?: number;
        instrument_name?: string;
        expiryDate?: string;
      };
      source?: string;
    };
    shortOption?: {
      parsed?: {
        bid_price?: number;
        ask_price?: number;
        instrument_name?: string;
        expiryDate?: string;
      };
      source?: string;
    };
  };

  rolling?: {
    mode?: RollingModeEnum;
    frequency?: RollingFrequencyEnum;
    valueUsd?: number;
    sendMessage?: boolean;
    minDaysBeforeExpiration?: number;
    isPartial?: boolean;
    apregoamento?: {
      enabled?: boolean;
      targetProfit?: number; // Target profit in USD for apregoamento
      maxWaitTime?: number; // Maximum time to wait for limit order to fill (in hours)
      fallbackToMarket?: boolean; // Whether to fallback to market if limit order doesn't fill
    };
    // partials?: [{
    //     quantity?: number;
    // 	minDaysBeforeExpiration?: number;
    // 	price?: number;
    // 	pricePerContact?: number;
    // 	timeInForce?: 'good_til_day' | 'good_til_cancelled' | 'fill_or_kill' | 'immediate_or_cancel';
    // 	postOnly?: boolean;
    // 	reduceOnly?: boolean;
    // 	label?: string;
    // }]
  };
}

export default IUserOptionStrategiesTravaHorizontalData;
