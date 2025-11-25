import { IInsurance } from '@/types/Insurances';

const getStrike = (opt: IInsurance): number | null => {
  const strike = opt?.parsed?.strike;
  if (strike === undefined || strike === null) return null;
  const numeric = typeof strike === 'string' ? Number(strike) : strike;
  return Number.isNaN(numeric) ? null : (numeric as number);
};

const getExpiryMs = (opt: IInsurance): number | undefined => {
  return opt?.parsed?.expiryTimestamp ? opt.parsed.expiryTimestamp + 1000 * 60 * 60 * 3 : undefined;
};

const getCurrentPriceUsd = (price: number, btcUsd: number): number => {
  const priceInBtc = price ?? 0;
  return priceInBtc * btcUsd;
};

const getMarketPriceUsd = (opt: IInsurance, btcUsd: number): number => {
  const priceInBtc = (opt?.parsed?.mark_price as number | undefined) ?? 0;
  return priceInBtc * btcUsd;
};

const getBidPriceUsd = (opt: IInsurance, btcUsd: number): number => {
  const priceInBtc = (opt?.parsed?.bid_price as number | undefined) ?? 0;
  return priceInBtc * btcUsd;
};

const getAskPriceUsd = (opt: IInsurance, btcUsd: number): number => {
  const priceInBtc = (opt?.parsed?.ask_price as number | undefined) ?? 0;
  return priceInBtc * btcUsd;
};

const getInstrumentName = (opt: IInsurance): string => {
  return opt?.parsed?.instrument_name || 'N/A';
};

const OptionsHelpers = {
  getStrike,
  getExpiryMs,
  getMarketPriceUsd,
  getBidPriceUsd,
  getAskPriceUsd,
  getInstrumentName,
  getCurrentPriceUsd,
};

export default OptionsHelpers;
