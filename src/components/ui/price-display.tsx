import { InstrumentPrice } from '@/hooks/useInstrumentSubscriptions';
import { usePriceChangeAnimation } from '@/hooks/usePriceChangeAnimation';
import OptionsHelpers from '@/lib/formatters/options';
import { cn } from '@/lib/utils';
import { IInsurance } from '@/types/Insurances';
import { ChevronDown, ChevronUp } from 'lucide-react';
import React, { useEffect } from 'react';

export interface PriceDisplayProps {
  price: number;
  instrumentPrice?: InstrumentPrice;
  formatPrice?: (price: number) => string;
  showRealTimeIndicator?: boolean;
  animationDuration?: number;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Component that displays a price with animation effects when the price changes
 *
 * @param price - The price value to display
 * @param instrumentPrice - Optional instrument price data for change detection
 * @param formatPrice - Optional function to format the price display
 * @param showRealTimeIndicator - Whether to show real-time indicator
 * @param animationDuration - Duration of the animation in milliseconds
 * @param className - Additional CSS classes
 * @param children - Optional children to render instead of price
 */
export const PriceDisplay: React.FC<PriceDisplayProps> = ({
  price,
  instrumentPrice,
  formatPrice = (p) => `$${p.toFixed(2)}`,
  showRealTimeIndicator = true,
  animationDuration = 2000,
  className,
  children,
}) => {
  const { animationState, triggerAnimation } = usePriceChangeAnimation({
    duration: animationDuration,
    positiveColor: 'text-green-500',
    negativeColor: 'text-red-500',
    neutralColor: 'text-blue-500',
  });

  // Trigger animation when price change is detected
  useEffect(() => {
    if (instrumentPrice?.priceChanged && instrumentPrice.changeDirection) {
      if (instrumentPrice.changeDirection === 'up') {
        triggerAnimation('positive');
      } else if (instrumentPrice.changeDirection === 'down') {
        triggerAnimation('negative');
      }
    }
  }, [instrumentPrice?.priceChanged, instrumentPrice?.changeDirection, triggerAnimation]);

  const isRealTime = instrumentPrice != null;
  const changeDirection = instrumentPrice?.changeDirection;

  return (
    <div
      className={cn(
        'relative inline-flex items-center gap-1 px-2 py-1 rounded',
        animationState.isAnimating && 'price-change-animation',
        animationState.changeType === 'positive' && 'text-green-500',
        animationState.changeType === 'negative' && 'text-red-500',
        className,
      )}
    >
      {children || <span className="font-medium">{formatPrice(price)}</span>}

      {showRealTimeIndicator && isRealTime && (
        <div className="inline-flex items-center gap-1">
          <div
            className={cn(
              'w-2 h-2 rounded-full animate-pulse',
              changeDirection === 'up' && 'bg-green-500',
              changeDirection === 'down' && 'bg-red-500',
              !changeDirection && 'bg-blue-500',
            )}
            title="Preço em tempo real"
          />
          {changeDirection && (
            <span className="text-xs">{changeDirection === 'up' ? <ChevronDown /> : <ChevronUp />}</span>
          )}
        </div>
      )}
    </div>
  );
};

export interface AnimatedPriceProps {
  option: IInsurance; // Option object
  instrumentPrices: Map<string, InstrumentPrice>;
  btcUsd: number;
  priceType?: 'market' | 'bid' | 'ask' | 'current';
  formatPrice?: (price: number) => string;
  className?: string;
  showRealTimeIndicator?: boolean;
  animationDuration?: number;
}

/**
 * Higher-level component that automatically gets price and instrument data for an option
 */
export const AnimatedOptionPrice: React.FC<AnimatedPriceProps> = ({
  option,
  instrumentPrices,
  btcUsd,
  priceType = 'market',
  formatPrice,
  className,
  showRealTimeIndicator = true,
  animationDuration = 2000,
}) => {
  // This would need to be imported from the helpers
  // For now, we'll assume these functions are available
  const getOptionPrice = React.useMemo(() => {
    if (priceType === 'bid') {
      return (opt: IInsurance, prices: Map<string, InstrumentPrice>, btc: number) => {
        return OptionsHelpers.getBidPriceUsd(opt, btc);
      };
    } else if (priceType === 'ask') {
      return (opt: IInsurance, prices: Map<string, InstrumentPrice>, btc: number) => {
        return OptionsHelpers.getAskPriceUsd(opt, btc);
      };
    }

    return (opt: IInsurance, prices: Map<string, InstrumentPrice>, btc: number) => {
      return OptionsHelpers.getMarketPriceUsd(opt, btc);
    };
  }, [priceType]);

  const getInstrumentName = React.useMemo(() => {
    // This should be imported from @/lib/formatters/options
    return (opt: IInsurance) => {
      return opt?.data?.instrument_name || 'UNKNOWN';
    };
  }, []);

  const instrumentName = getInstrumentName(option);
  const instrumentPrice = instrumentPrices.get(instrumentName);
  const price = getOptionPrice(option, instrumentPrices, btcUsd);

  return (
    <PriceDisplay
      price={price}
      instrumentPrice={instrumentPrice}
      formatPrice={formatPrice}
      showRealTimeIndicator={showRealTimeIndicator}
      animationDuration={animationDuration}
      className={className}
    />
  );
};

export default PriceDisplay;
