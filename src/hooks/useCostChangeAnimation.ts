import { useCallback, useEffect, useRef, useState } from 'react';
import { useAutoPriceChangeAnimation } from './usePriceChangeAnimation';

export interface CostChangeData {
  cost: number;
  isPositive: boolean;
  hasChanged: boolean;
  lastChangeTime: number;
  animationState?: object;
}

/**
 * Hook for tracking and animating cost changes
 *
 * @param cost Current cost value
 * @param animationDuration Duration of animation in milliseconds
 * @returns Object with cost data and animation state
 *
 * @example
 * ```tsx
 * const { costData, animationState } = useCostChangeAnimation(
 *   (pair.cost ?? 0) * btcUsd,
 *   800
 * );
 *
 * return (
 *   <div className={animationState.animationClass}>
 *     {FormatPriceToUsdCurrencyString(costData.cost)}
 *   </div>
 * );
 * ```
 */
export const useCostChangeAnimation = (cost: number, animationDuration: number = 800) => {
  const previousCostRef = useRef<number | null>(null);
  const [lastChangeTime, setLastChangeTime] = useState<number>(0);

  const { animationState } = useAutoPriceChangeAnimation(cost, {
    duration: animationDuration,
    positiveColor: 'bg-green-500',
    negativeColor: 'bg-red-500',
    neutralColor: 'bg-blue-500',
  });

  // Track cost changes
  const hasChanged = useCallback(() => {
    const prevCost = previousCostRef.current;
    if (prevCost !== null && prevCost !== cost) {
      setLastChangeTime(Date.now());
      return true;
    }
    return false;
  }, [cost]);

  // Update previous cost reference
  useEffect(() => {
    if (hasChanged()) {
      // Cost has changed, animation will be triggered automatically
    }
    previousCostRef.current = cost;
  }, [cost, hasChanged]);

  const costData: CostChangeData = {
    cost: Math.abs(cost),
    isPositive: cost > 0,
    hasChanged: Date.now() - lastChangeTime < animationDuration,
    lastChangeTime,
    animationState,
  };

  return {
    costData,
    animationState,
  };
};
