export interface IUserOptionStrategies {
  _id?: string;
  userId?: string;
  optionStrategyTypeId?: string;
  optionStrategyData?: object;
  status?: string | (typeof UserOptionStrategiesStatusEnum)[keyof typeof UserOptionStrategiesStatusEnum];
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
