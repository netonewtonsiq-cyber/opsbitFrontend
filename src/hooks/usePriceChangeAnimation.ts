import { useCallback, useEffect, useRef, useState } from 'react';

export interface PriceChangeAnimationConfig {
  duration?: number; // Animation duration in milliseconds
  positiveColor?: string; // Color for price increases
  negativeColor?: string; // Color for price decreases
  neutralColor?: string; // Color for price updates without direction
}

export interface PriceChangeState {
  isAnimating: boolean;
  changeType: 'positive' | 'negative' | 'neutral' | null;
  animationClass: string;
}

/**
 * Custom hook for managing price change animations
 *
 * @param config Animation configuration options
 * @returns Object with animation state and trigger function
 *
 * @example
 * ```tsx
 * const { animationState, triggerAnimation } = usePriceChangeAnimation({
 *   duration: 2000,
 *   positiveColor: 'bg-green-500',
 *   negativeColor: 'bg-red-500',
 * });
 *
 * // Trigger animation when price changes
 * useEffect(() => {
 *   if (newPrice > oldPrice) {
 *     triggerAnimation('positive');
 *   } else if (newPrice < oldPrice) {
 *     triggerAnimation('negative');
 *   }
 * }, [newPrice, oldPrice]);
 * ```
 */
export const usePriceChangeAnimation = (config: PriceChangeAnimationConfig = {}) => {
  const {
    duration = 2000,
    positiveColor = 'bg-green-500',
    negativeColor = 'bg-red-500',
    neutralColor = 'bg-blue-500',
  } = config;

  const [animationState, setAnimationState] = useState<PriceChangeState>({
    isAnimating: false,
    changeType: null,
    animationClass: '',
  });

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerAnimation = useCallback(
    (changeType: 'positive' | 'negative' | 'neutral') => {
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Get the appropriate color class
      const colorClass =
        changeType === 'positive' ? positiveColor : changeType === 'negative' ? negativeColor : neutralColor;

      // Set animation state
      setAnimationState({
        isAnimating: true,
        changeType,
        animationClass: `price-change-animation ${colorClass}`,
      });

      // Clear animation after duration
      timeoutRef.current = setTimeout(() => {
        setAnimationState({
          isAnimating: false,
          changeType: null,
          animationClass: '',
        });
      }, duration);
    },
    [duration, positiveColor, negativeColor, neutralColor],
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    animationState,
    triggerAnimation,
  };
};

/**
 * Hook for automatically triggering price change animations based on price values
 *
 * @param currentPrice Current price value
 * @param config Animation configuration options
 * @returns Animation state and manual trigger function
 *
 * @example
 * ```tsx
 * const { animationState } = useAutoPriceChangeAnimation(price, {
 *   duration: 1500,
 *   positiveColor: 'bg-emerald-500',
 *   negativeColor: 'bg-rose-500',
 * });
 *
 * return (
 *   <div className={`relative ${animationState.animationClass}`}>
 *     ${price.toFixed(2)}
 *   </div>
 * );
 * ```
 */
export const useAutoPriceChangeAnimation = (
  currentPrice: number | null | undefined,
  config: PriceChangeAnimationConfig = {},
) => {
  const previousPriceRef = useRef<number | null>(null);
  const { animationState, triggerAnimation } = usePriceChangeAnimation(config);

  useEffect(() => {
    const prevPrice = previousPriceRef.current;

    if (currentPrice != null && prevPrice != null && currentPrice !== prevPrice) {
      if (currentPrice > prevPrice) {
        triggerAnimation('positive');
      } else if (currentPrice < prevPrice) {
        triggerAnimation('negative');
      } else {
        triggerAnimation('neutral');
      }
    }

    previousPriceRef.current = currentPrice ?? null;
  }, [currentPrice, triggerAnimation]);

  return {
    animationState,
    triggerAnimation,
  };
};
