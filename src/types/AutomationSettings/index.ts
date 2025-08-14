export interface IAutomationSettings {
  _id?: string;
  userId?: string;
  marginProtection?: {
    monitoringDistance?: number;
    newSettlementDistance?: number;
    isEnabled?: boolean;
  };
  takeProfit?: {
    amount?: number;
    isEnabled?: boolean;
  };
  stopGain?: {
    amount?: number;
    interval?: number;
    isEnabled?: boolean;
  };
  entranceAutomation?: {
    settlementPrice?: number;
    balance?: number;
    orderPrice?: number;
    maxOrders?: number;
    priceInterval?: number;
    maxPrice?: number;
    leverage?: number;
    isEnabled?: boolean;
  };
  isEnabled?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
