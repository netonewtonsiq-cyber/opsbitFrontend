export interface IUserOptionStrategiesTravaHorizontalData {
  // Vencimento máximo (da put comprada) - serão os meses da Deribit ou bybit
  maxExpiration?: string; // e.g., "1M", "3M", "6M"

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

  rolling: {
    mode: 'AUTOMATIC' | 'MANUAL';
    frequency: 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
    valueUsd: number;
    sendMessage: boolean;
    minDaysBeforeExpiration: number;
    isPartial: boolean;
    isManual: boolean;
  };
}

export interface IUserOptionStrategies {
  _id?: string;
  userId?: string;
  optionStrategyTypeId?: string;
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
