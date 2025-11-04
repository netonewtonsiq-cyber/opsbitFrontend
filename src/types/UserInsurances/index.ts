import { ModeEnum } from "@/app/seguros/components/SeguroTab/components/ConfigurationsForm";

export interface IUserInsurances {
  _id?: string;
  userId?: string;
  insuranceId?: string;
  source?: string;
  insuranceData?: object;
  contractsBought?: number;
  buyPrice?: number;
  buyPricePerContact?: number;
  buyDate?: Date;
  sellPrice?: number;
  sellDate?: Date;
  status?: string;
  isEnabled?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  analysisInfos?: {
    totalGuarantees: number;
    settlementPriceUsd: number;
    mode: ModeEnum;
  };
}

export const UserInsurancesStatusEnum = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
};
