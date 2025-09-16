export interface IOptionOrders {
  _id?: string;
  userId?: string;
  optionStrategyTypeId?: string;
  userIntegrationId?: string;
  insuranceId?: string;
  response?: object;
  orderId?: string;
  instrumentName?: string;
  estimatedProfit?: number;
  estimatedProfitCombo?: number;
  isRoll?: boolean;
  parsed?: object;
  side?: string;
  amount?: number;
  priceRequested?: number;
  priceExecuted?: number;
  filledAmount?: number;
  status?: string;
  filledAt?: Date;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const OptionOrdersStatusEnum = {
  FILLED: 'FILLED',
  CANCELLED: 'CANCELLED',
  PENDING: 'PENDING',
  ERROR: 'ERROR',
};

export const OrderSideEnum = {
  BUY: 'BUY',
  SELL: 'SELL',
};
