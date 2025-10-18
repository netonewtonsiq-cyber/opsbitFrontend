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
}

export interface IResultsResponse {
  data: IResultsData;
}
