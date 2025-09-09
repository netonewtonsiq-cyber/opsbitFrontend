import { InstrumentPrice } from '@/hooks/useInstrumentSubscriptions';
import OptionsHelpers from '@/lib/formatters/options';

// Type for option data that's compatible with OptionsHelpers
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OptionData = any;

export type PriceType = 'market' | 'bid' | 'ask' | 'current';

/**
 * Gets the price for an option, preferring real-time data when available
 *
 * @param option The option object
 * @param instrumentPrices Map of real-time instrument prices
 * @param btcUsd Current BTC to USD rate
 * @param priceType Type of price to retrieve
 * @returns Price in USD
 *
 * @example
 * ```tsx
 * const marketPrice = getOptionPrice(option, instrumentPrices, btcUsd, 'market');
 * const bidPrice = getOptionPrice(option, instrumentPrices, btcUsd, 'bid');
 * ```
 */
export const getOptionPrice = (
  option: OptionData,
  instrumentPrices: Map<string, InstrumentPrice>,
  btcUsd: number = 0,
  priceType: PriceType = 'market',
): number => {
  const instrumentName = OptionsHelpers.getInstrumentName(option);
  const realtimePrice = instrumentPrices.get(instrumentName);

  // Use real-time price if available
  if (realtimePrice) {
    switch (priceType) {
      case 'market':
        return OptionsHelpers.getCurrentPriceUsd(
          realtimePrice.marketPrice ?? realtimePrice.currentPrice ?? option.parsed.mark_price,
          btcUsd,
        );
      case 'bid':
        return realtimePrice.bidPrice ?? OptionsHelpers.getBidPriceUsd(option, btcUsd);
      case 'ask':
        return realtimePrice.askPrice ?? OptionsHelpers.getAskPriceUsd(option, btcUsd);
      case 'current':
        return realtimePrice.currentPrice ?? OptionsHelpers.getMarketPriceUsd(option, btcUsd);
      default:
        return (
          realtimePrice.marketPrice ?? realtimePrice.currentPrice ?? OptionsHelpers.getMarketPriceUsd(option, btcUsd)
        );
    }
  }

  // Fallback to static prices from OptionsHelpers
  switch (priceType) {
    case 'market':
      return OptionsHelpers.getMarketPriceUsd(option, btcUsd);
    case 'bid':
      return OptionsHelpers.getBidPriceUsd(option, btcUsd);
    case 'ask':
      return OptionsHelpers.getAskPriceUsd(option, btcUsd);
    case 'current':
      return OptionsHelpers.getMarketPriceUsd(option, btcUsd);
    default:
      return OptionsHelpers.getMarketPriceUsd(option, btcUsd);
  }
};

/**
 * Checks if an option has real-time price data available
 *
 * @param option The option object
 * @param instrumentPrices Map of real-time instrument prices
 * @returns True if real-time price data is available
 *
 * @example
 * ```tsx
 * const hasRealTime = hasRealTimePrice(option, instrumentPrices);
 * if (hasRealTime) {
 *   // Show real-time indicator
 * }
 * ```
 */
export const hasRealTimePrice = (option: OptionData, instrumentPrices: Map<string, InstrumentPrice>): boolean => {
  const instrumentName = OptionsHelpers.getInstrumentName(option);
  return instrumentPrices.has(instrumentName);
};

/**
 * Gets all available price types for an option with real-time data when available
 *
 * @param option The option object
 * @param instrumentPrices Map of real-time instrument prices
 * @param btcUsd Current BTC to USD rate
 * @returns Object containing all price types
 *
 * @example
 * ```tsx
 * const prices = getAllOptionPrices(option, instrumentPrices, btcUsd);
 * console.log(prices.market, prices.bid, prices.ask, prices.current);
 * ```
 */
export const getAllOptionPrices = (
  option: OptionData,
  instrumentPrices: Map<string, InstrumentPrice>,
  btcUsd: number = 0,
) => {
  return {
    market: getOptionPrice(option, instrumentPrices, btcUsd, 'market'),
    bid: getOptionPrice(option, instrumentPrices, btcUsd, 'bid'),
    ask: getOptionPrice(option, instrumentPrices, btcUsd, 'ask'),
    current: getOptionPrice(option, instrumentPrices, btcUsd, 'current'),
    hasRealTime: hasRealTimePrice(option, instrumentPrices),
  };
};

/**
 * Gets real-time price data for an instrument if available
 *
 * @param instrumentName Name of the instrument
 * @param instrumentPrices Map of real-time instrument prices
 * @returns InstrumentPrice object or undefined if not available
 *
 * @example
 * ```tsx
 * const priceData = getRealTimeInstrumentPrice('BTC-29MAR24-65000-P', instrumentPrices);
 * if (priceData) {
 *   console.log(priceData.currentPrice, priceData.timestamp);
 * }
 * ```
 */
export const getRealTimeInstrumentPrice = (
  instrumentName: string,
  instrumentPrices: Map<string, InstrumentPrice>,
): InstrumentPrice | undefined => {
  return instrumentPrices.get(instrumentName);
};
