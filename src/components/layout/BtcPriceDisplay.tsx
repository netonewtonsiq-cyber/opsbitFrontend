'use client';

import { FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { Bitcoin, Wifi, WifiOff } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface BtcPriceDisplayProps {
  isCollapsed?: boolean;
  className?: string;
}

export const BtcPriceDisplay: React.FC<BtcPriceDisplayProps> = ({ isCollapsed = false, className = '' }) => {
  const { bitcoin, isConnectedToWebSocket } = useBitcoinStore();
  const [displayPrice, setDisplayPrice] = useState<number | null>(null);
  const previousPriceRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);

  // Handle smooth price animation
  useEffect(() => {
    if (!bitcoin?.btcUsd) {
      setDisplayPrice(null);
      return;
    }

    const targetPrice = bitcoin.btcUsd;
    const startPrice = previousPriceRef.current || targetPrice;

    // If it's the first load or prices are very close, just set it directly
    if (previousPriceRef.current === null || Math.abs(targetPrice - startPrice) < 10) {
      setDisplayPrice(targetPrice);
      previousPriceRef.current = targetPrice;
      return;
    }

    // Cancel any existing animation
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
    }

    const duration = 1000; // Animation duration in ms
    const startTime = performance.now();

    // Animation function
    const animatePrice = (currentTime: number) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);

      // Easing function for smoother animation
      const easeOutCubic = (x: number): number => 1 - Math.pow(1 - x, 3);
      const easedProgress = easeOutCubic(progress);

      // Calculate current price in the animation
      const currentPrice = startPrice + (targetPrice - startPrice) * easedProgress;
      setDisplayPrice(currentPrice);

      // Continue animation if not complete
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animatePrice);
      } else {
        // Animation complete
        setDisplayPrice(targetPrice);
        previousPriceRef.current = targetPrice;
        animationRef.current = null;
      }
    };

    // Start animation
    animationRef.current = requestAnimationFrame(animatePrice);
    previousPriceRef.current = targetPrice;

    // Cleanup
    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [bitcoin?.btcUsd]);

  // Format price with proper currency formatting
  const formattedPrice = displayPrice ? FormatPriceToUsdCurrencyString(displayPrice) : 'Carregando...';

  // Handle toast display for collapsed view
  const handleCollapsedClick = () => {
    toast.custom(
      () => (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Bitcoin className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-medium text-foreground">Bitcoin</span>
            </div>

            {/* Connection Status */}
            <div className="flex items-center gap-1">
              {isConnectedToWebSocket ? (
                <div className="flex items-center gap-1" title="Preço em tempo real">
                  <Wifi className="w-3 h-3 text-green-500" />
                  <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></div>
                </div>
              ) : (
                <div className="flex items-center gap-1" title="Dados offline">
                  <WifiOff className="w-3 h-3 text-gray-400" />
                </div>
              )}
            </div>
          </div>

          {/* Price Display */}
          {displayPrice ? (
            <div>
              <div className="text-lg font-bold font-mono text-foreground">{formattedPrice}</div>
            </div>
          ) : (
            // Loading state
            <div className="space-y-2">
              <div className="h-6 bg-muted rounded animate-pulse"></div>
              <div className="h-4 bg-muted rounded animate-pulse w-2/3"></div>
            </div>
          )}
        </div>
      ),
      {
        duration: 3000,
      },
    );
  };

  if (isCollapsed) {
    // Collapsed view - show only icon and price
    return (
      <div
        className={`flex flex-col items-center gap-1 p-2 border border-border rounded-lg bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors ${className}`}
        title={
          bitcoin
            ? `${Math.floor(bitcoin.btcUsd / 1000)}K - Clique para ver detalhes`
            : 'Bitcoin - Clique para ver detalhes'
        }
        onClick={handleCollapsedClick}
      >
        <div className="flex items-center gap-1">
          <Bitcoin className="w-4 h-4 text-orange-500" />
        </div>

        {displayPrice && (
          <div className="text-center">
            <div className="text-xs font-mono font-semibold text-foreground">{Math.floor(displayPrice / 1000)}K</div>
          </div>
        )}
      </div>
    );
  }

  // Expanded view - show full details
  return (
    <div className={`bg-card border bg-primary/5 border-border rounded-lg p-3 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Bitcoin className="w-4 h-4 text-orange-500" />
          <span className="text-sm font-medium text-foreground">Bitcoin</span>
        </div>

        {/* Connection Status */}
        <div className="flex items-center gap-1">
          {isConnectedToWebSocket ? (
            <div className="flex items-center gap-1" title="Preço em tempo real">
              <Wifi className="w-3 h-3 text-green-500" />
              <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          ) : (
            <div className="flex items-center gap-1" title="Dados offline">
              <WifiOff className="w-3 h-3 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* Price Display */}
      {displayPrice ? (
        <div>
          <div className="text-lg font-bold font-mono text-foreground">{formattedPrice}</div>
        </div>
      ) : (
        // Loading state
        <div className="space-y-2">
          <div className="h-6 bg-muted rounded animate-pulse"></div>
          <div className="h-4 bg-muted rounded animate-pulse w-2/3"></div>
        </div>
      )}
    </div>
  );
};
