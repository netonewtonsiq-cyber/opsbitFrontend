export interface IAutomationSettings {
  _id?: string;
  userId?: string;
  marginProtection?: {
    monitoringDistance?: number;
    newSettlementDistance?: number;
    isEnabled?: boolean;
  };
  priceAlert?: {
    minPrice?: number;
    maxPrice?: number;
    intervalOfAlert?: number;
    isEnabled?: boolean;
  };
  takeProfit?: {
    takeProfit?: number;
    isEnabled?: boolean;
  };
  stopGain?: {
    stopGain?: number;
    interval?: number;
    isEnabled?: boolean;
  };
  entranceAutomation?: {
    totalAmount?: number;
    ordersAmount?: number;
    priceInterval?: number;
    minPrice?: number;
    takeProfit?: number;
    leverage?: number;
    operationType?: string;
    isEnabled?: boolean;
  };
  isEnabled?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const AutomationSettingsOperationType = {
  BUY: 'BUY',
  SELL: 'SELL',
};
