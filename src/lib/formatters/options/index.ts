const getStrike = (opt: any): number | null => {
  const strike = opt?.parsed?.strike;
  if (strike === undefined || strike === null) return null;
  const numeric = typeof strike === 'string' ? Number(strike) : strike;
  return Number.isNaN(numeric) ? null : (numeric as number);
};

const getExpiryMs = (opt: any): number | undefined => {
  // API provides ms in parsed.expiryTimestamp
  return opt?.parsed?.expiryTimestamp;
};

const getMarketPriceUsd = (opt: any, btcUsd: number): number => {
  const priceInBtc = (opt?.parsed?.mark_price as number | undefined) ?? 0;
  return priceInBtc * btcUsd;
};

const getBidPriceUsd = (opt: any, btcUsd: number): number => {
  const priceInBtc = (opt?.parsed?.bid_price as number | undefined) ?? 0;
  return priceInBtc * btcUsd;
};

const getAskPriceUsd = (opt: any, btcUsd: number): number => {
  const priceInBtc = (opt?.parsed?.ask_price as number | undefined) ?? 0;
  return priceInBtc * btcUsd;
};

const getInstrumentName = (opt: any): string => {
  return opt?.data?.instrument_name || opt?.data?.displayName || 'N/A';
};

const OptionsHelpers = {
  getStrike,
  getExpiryMs,
  getMarketPriceUsd,
  getBidPriceUsd,
  getAskPriceUsd,
  getInstrumentName,
};

export default OptionsHelpers;
