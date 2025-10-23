export interface IFeatures {
  // Estratégias
  optionStrategies?: boolean;

  // Seguros
  insurances?: boolean;
}

export interface IPlans {
  _id?: string;
  name?: string;
  description?: string;
  price?: {
    brl?: {
      oldPrice?: number;
      price?: number;
    };
    usd?: {
      oldPrice?: number;
      price?: number;
    };
    sats?: {
      oldPrice?: number;
      price?: number;
    };
  };
  billingCycle?: string;
  access?: {
    daysOfAccess?: number;
    trialDays?: number;
  };
  paymentMethods?: {
    lightning?: {
      address?: string;
    };
  };
  uiOptions?: {
    isPopular?: boolean;
    order?: number;
  };
  features?: IFeatures;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
