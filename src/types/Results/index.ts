export interface IStrategyResult {
  _id: string;
  status: string;
  currentProfit: number;
  currentRisk: number;
  initialCost: number;
  riskMax: number;
  isEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProfit {
  rollNumber: number;
  rollDate: Date;
  instrument_name: string;
  amount: number;
  profit: number;
  strategyId: string;
}

export interface IResultsData {
  totalProfit: number;
  totalRisk: number;
  totalInitialCost: number;
  totalMaxRisk: number;
  activeStrategiesCount: number;
  enabledStrategiesCount: number;
  profitPercentage: number;
  riskPercentage: number;
  strategies: IStrategyResult[];
  averageProfitPerRoll: number;
  totalOfRolls: number;
  last15Profits: IProfit[];
  highestProfit: IProfit | null;
}

export interface IResultsResponse {
  data: IResultsData;
}
