export interface IInsuranceDataDeribit {
  high?: number;
  low?: number;
  last?: number;
  instrument_name?: string;
  bid_price?: number;
  ask_price?: number;
  open_interest?: number;
  mark_price?: number;
  creation_timestamp?: number;
  price_change?: number;
  interest_rate?: number;
  volume?: number;
  mark_iv?: number;
  underlying_price?: number;
  underlying_index?: string;
  estimated_delivery_price?: number;
  base_currency?: string;
  quote_currency?: string;
  volume_usd?: number;
  mid_price?: number;
}

export interface IInsurance {
  _id?: string;
  source?: string;
  data?: IInsuranceDataDeribit;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const InsuranceSourceEnum = {
  DERIBIT: 'DERIBIT',
};
