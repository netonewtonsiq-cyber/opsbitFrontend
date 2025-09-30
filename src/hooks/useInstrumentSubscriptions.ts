import { useCallback, useEffect, useState } from 'react';
import { WebSocketMessage } from './useWebSocket';

// Interface for real-time instrument prices
export interface InstrumentPrice {
  instrumentName: string;
  currentPrice?: number;
  previousPrice?: number;
  marketPrice?: number;
  bidPrice?: number;
  askPrice?: number;
  timestamp?: string;
  source?: string;
  priceChanged?: boolean; // Flag indicating if price changed from last update
  changeDirection?: 'up' | 'down' | 'same'; // Direction of price change
  parsed?: {
    strike?: number;
    underlying?: string;
    optionType?: string;
    expiryDate?: string;
    expiryTimestamp?: number;
    delta?: number;
    mark_price?: number;
    bid_price?: number;
    ask_price?: number;
  };
}

// Interface for the WebSocket instance (minimal requirements)
export interface WebSocketInstance {
  addEventListener?: (eventType: string, callback: (message: WebSocketMessage) => void) => () => void;
  subscribeToInstrument?: (instrumentName: string) => void;
  unsubscribeFromInstrument?: (instrumentName: string) => void;
  isConnected?: boolean;
  isAuthenticated?: boolean;
}

export interface UseInstrumentSubscriptionsConfig {
  webSocket: WebSocketInstance | null;
  instrumentNames: string[];
  autoSubscribe?: boolean;
}

export interface UseInstrumentSubscriptionsReturn {
  instrumentPrices: Map<string, InstrumentPrice>;
  subscribedInstruments: Set<string>;
  isConnected: boolean;
  isAuthenticated: boolean;
  subscribeToInstrument: (instrumentName: string) => void;
  unsubscribeFromInstrument: (instrumentName: string) => void;
  subscribeToInstruments: (instrumentNames: string[]) => void;
  unsubscribeFromInstruments: (instrumentNames: string[]) => void;
  getInstrumentPrice: (instrumentName: string) => InstrumentPrice | undefined;
  hasRealTimePrice: (instrumentName: string) => boolean;
  clearAllSubscriptions: () => void;
}

/**
 * Custom hook for managing WebSocket instrument channel subscriptions
 *
 * @param config Configuration object containing WebSocket instance and instrument names
 * @returns Object with subscription management functions and real-time price data
 *
 * @example
 * ```tsx
 * const {
 *   instrumentPrices,
 *   subscribeToInstrument,
 *   hasRealTimePrice
 * } = useInstrumentSubscriptions({
 *   webSocket: webSocketInstance,
 *   instrumentNames: ['BTC-29MAR24-65000-P', 'BTC-29MAR24-70000-C'],
 *   autoSubscribe: true
 * });
 * ```
 */
export const useInstrumentSubscriptions = (
  config: UseInstrumentSubscriptionsConfig,
): UseInstrumentSubscriptionsReturn => {
  const { webSocket, instrumentNames, autoSubscribe = true } = config;

  // State for real-time instrument prices
  const [instrumentPrices, setInstrumentPrices] = useState<Map<string, InstrumentPrice>>(new Map());
  const [subscribedInstruments, setSubscribedInstruments] = useState<Set<string>>(new Set());

  // Connection status
  const isConnected = webSocket?.isConnected ?? false;
  const isAuthenticated = webSocket?.isAuthenticated ?? false;

  // Handle WebSocket price updates for instruments
  const handleInstrumentPriceUpdate = useCallback((message: WebSocketMessage) => {
    if (message.channel && message.channel.startsWith('price:instrument:') && message.data) {
      try {
        const instrumentName = message.channel.replace('price:instrument:', '');
        const priceData = JSON.parse(message.data);

        setInstrumentPrices((prev) => {
          const newMap = new Map(prev);
          const existingPrice = prev.get(instrumentName);

          const newCurrentPrice = priceData.currentPrice || priceData.price;
          const newMarketPrice = priceData.mark_price || priceData.markPrice;
          const newBidPrice = priceData.bid_price || priceData.bidPrice;
          const newAskPrice = priceData.ask_price || priceData.askPrice;

          // Determine if price changed and direction
          let priceChanged = false;
          let changeDirection: 'up' | 'down' | 'same' = 'same';

          if (existingPrice) {
            const oldPrice = existingPrice.currentPrice ?? existingPrice.marketPrice;
            const newPrice = newCurrentPrice ?? newMarketPrice;

            if (oldPrice != null && newPrice != null && oldPrice !== newPrice) {
              priceChanged = true;
              changeDirection = newPrice > oldPrice ? 'up' : 'down';
            }
          }

          const instrumentPrice: InstrumentPrice = {
            instrumentName,
            currentPrice: newCurrentPrice,
            previousPrice: existingPrice?.currentPrice ?? priceData.previousPrice,
            marketPrice: newMarketPrice,
            bidPrice: newBidPrice,
            askPrice: newAskPrice,
            timestamp: priceData.timestamp || priceData.changedAt,
            source: priceData.source,
            parsed: priceData.parsed,
            priceChanged,
            changeDirection,
          };

          newMap.set(instrumentName, instrumentPrice);

          return newMap;
        });
      } catch (error) {
        console.error('Error parsing instrument price data:', error);
      }
    }
  }, []);

  // Set up WebSocket event listeners
  useEffect(() => {
    if (!webSocket?.addEventListener) return;

    const cleanup = webSocket.addEventListener('channel_message', handleInstrumentPriceUpdate);

    return cleanup;
  }, [webSocket, handleInstrumentPriceUpdate]);

  // Subscribe to a single instrument
  const subscribeToInstrument = useCallback(
    (instrumentName: string) => {
      if (!webSocket?.subscribeToInstrument || !isAuthenticated || !instrumentName) {
        console.warn('Cannot subscribe to instrument:', {
          hasWebSocket: !!webSocket,
          isAuthenticated,
          instrumentName,
        });
        return;
      }

      if (!subscribedInstruments.has(instrumentName)) {
        webSocket.subscribeToInstrument(instrumentName);
        setSubscribedInstruments((prev) => new Set(prev).add(instrumentName));
      }
    },
    [webSocket, isAuthenticated, subscribedInstruments],
  );

  // Unsubscribe from a single instrument
  const unsubscribeFromInstrument = useCallback(
    (instrumentName: string) => {
      if (!webSocket?.unsubscribeFromInstrument || !instrumentName) return;

      if (subscribedInstruments.has(instrumentName)) {
        webSocket.unsubscribeFromInstrument(instrumentName);
        setSubscribedInstruments((prev) => {
          const newSet = new Set(prev);
          newSet.delete(instrumentName);
          return newSet;
        });
      }
    },
    [webSocket, subscribedInstruments],
  );

  // Subscribe to multiple instruments
  const subscribeToInstruments = useCallback(
    (instruments: string[]) => {
      instruments.forEach((instrumentName) => {
        if (instrumentName) {
          subscribeToInstrument(instrumentName);
        }
      });
    },
    [subscribeToInstrument],
  );

  // Unsubscribe from multiple instruments
  const unsubscribeFromInstruments = useCallback(
    (instruments: string[]) => {
      instruments.forEach((instrumentName) => {
        if (instrumentName) {
          unsubscribeFromInstrument(instrumentName);
        }
      });
    },
    [unsubscribeFromInstrument],
  );

  // Get price data for a specific instrument
  const getInstrumentPrice = useCallback(
    (instrumentName: string): InstrumentPrice | undefined => {
      return instrumentPrices.get(instrumentName);
    },
    [instrumentPrices],
  );

  // Check if an instrument has real-time price data
  const hasRealTimePrice = useCallback(
    (instrumentName: string): boolean => {
      return instrumentPrices.has(instrumentName);
    },
    [instrumentPrices],
  );

  // Clear all subscriptions
  const clearAllSubscriptions = useCallback(() => {
    subscribedInstruments.forEach((instrumentName) => {
      unsubscribeFromInstrument(instrumentName);
    });
  }, [subscribedInstruments, unsubscribeFromInstrument]);

  // Auto-subscribe to instruments when list changes
  useEffect(() => {
    if (!autoSubscribe || !isAuthenticated || !instrumentNames.length) return;

    const validInstruments = instrumentNames.filter(Boolean);
    const instrumentsToSubscribe = new Set(validInstruments);
    const currentSubscriptions = subscribedInstruments;

    // Subscribe to new instruments
    instrumentsToSubscribe.forEach((instrumentName) => {
      if (!currentSubscriptions.has(instrumentName)) {
        subscribeToInstrument(instrumentName);
      }
    });

    // Unsubscribe from instruments no longer needed
    currentSubscriptions.forEach((instrumentName) => {
      if (!instrumentsToSubscribe.has(instrumentName)) {
        unsubscribeFromInstrument(instrumentName);
      }
    });
  }, [
    autoSubscribe,
    isAuthenticated,
    instrumentNames,
    subscribeToInstrument,
    unsubscribeFromInstrument,
    subscribedInstruments,
  ]); // Removed subscribedInstruments from dependencies to prevent infinite loops

  // Clean up subscriptions on unmount
  useEffect(() => {
    return () => {
      clearAllSubscriptions();
    };
  }, []); // Only run on unmount

  return {
    instrumentPrices,
    subscribedInstruments,
    isConnected,
    isAuthenticated,
    subscribeToInstrument,
    unsubscribeFromInstrument,
    subscribeToInstruments,
    unsubscribeFromInstruments,
    getInstrumentPrice,
    hasRealTimePrice,
    clearAllSubscriptions,
  };
};
