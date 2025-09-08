import { IBitcoin, useBitcoinStore } from '@/store/bitcoin.store';
import { useCallback, useEffect, useState } from 'react';
import { useWebSocket, WebSocketMessage } from './useWebSocket';

export interface BtcPriceData {
  price: number;
  timestamp: string;
  source?: string;
  previousPrice?: number;
  changedAt?: string;
}

export interface UseBitcoinWebSocketConfig {
  token?: string | null;
  autoSubscribe?: boolean;
  wsUrl?: string;
}

export const useBitcoinWebSocket = (config: UseBitcoinWebSocketConfig = {}) => {
  const { token, wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080/ws' } = config;

  // State for BTC price data
  const [btcPrice, setBtcPrice] = useState<BtcPriceData | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [priceHistory, setPriceHistory] = useState<BtcPriceData[]>([]);

  // Get Bitcoin store actions
  const { setBitcoin } = useBitcoinStore();

  // Initialize WebSocket
  const webSocket = useWebSocket({
    url: wsUrl,
    token,
    autoConnect: !!token,
  });

  // Handle BTC price updates
  const handleBtcPriceUpdate = useCallback(
    (message: WebSocketMessage) => {
      // Handle both channel names: 'price:btc' and 'BTC_PRICE'
      if ((message.channel === 'price:btc' || message.channel === 'BTC_PRICE') && message.data) {
        try {
          const priceData: BtcPriceData = JSON.parse(message.data);

          // Update local state
          setBtcPrice(priceData);
          setLastUpdate(new Date());

          // Add to price history (keep last 100 entries)
          setPriceHistory((prev) => {
            const newHistory = [...prev, priceData];
            return newHistory.slice(-100);
          });

          // Update the Bitcoin store with the new price data
          const bitcoinData: IBitcoin = {
            btcUsd: priceData.price,
            satUsd: priceData.price / 100000000, // Convert BTC to SAT
            sources: [
              {
                name: priceData.source || 'WebSocket',
                price: priceData.price,
                timestamp: priceData.timestamp,
              },
            ],
            fetchedAt: new Date(priceData.timestamp),
          };

          // Save to Zustand store - this will trigger sidebar updates
          setBitcoin(bitcoinData);
        } catch (error) {
          console.error('❌ Error parsing BTC price data:', error, 'Raw data:', message.data);
        }
      } else {
        console.log('📢 Non-BTC channel message:', message.channel, message.type);
      }
    },
    [setBitcoin],
  );

  // Handle authentication success - ALWAYS subscribe to BTC price
  const handleAuthSuccess = useCallback(() => {
    try {
      // Method 1: Use the built-in BTC subscription
      webSocket.subscribeToBtcPrice();

      // Method 2: Subscribe to BTC_PRICE channel directly
      webSocket.sendMessage({ type: 'subscribe', channel: 'BTC_PRICE' });

      // Method 3: Subscribe to price:btc channel
      webSocket.sendMessage({ type: 'subscribe', channel: 'price:btc' });

      console.log('🚀 Auto-subscription requests sent for BTC price channels');
    } catch (error) {
      console.error('❌ Failed to subscribe to BTC price:', error);
    }
  }, []); // No dependencies to prevent re-creation

  // Handle authentication errors
  const handleAuthError = useCallback((message: WebSocketMessage) => {
    console.error('WebSocket authentication failed:', message.error);
  }, []);

  // Handle subscription success
  const handleSubscriptionSuccess = useCallback((message: WebSocketMessage) => {
    if (message.channel === 'price:btc' || message.channel === 'BTC_PRICE') {
      console.log('✅ Successfully subscribed to BTC price updates:', message.channel);
    } else {
      console.log('✅ Subscription successful:', message.channel);
    }
  }, []);

  // Handle general errors
  const handleError = useCallback((message: WebSocketMessage) => {
    console.error('WebSocket error:', message.error);
  }, []);

  // Set up event listeners
  useEffect(() => {
    if (!webSocket.addEventListener) {
      console.log('⚠️ WebSocket not ready yet');
      return;
    }

    console.log('🔧 Setting up WebSocket event listeners...');
    const cleanupFunctions: (() => void)[] = [];

    // Listen for BTC price updates
    cleanupFunctions.push(webSocket.addEventListener('channel_message', handleBtcPriceUpdate));

    // Listen for authentication events - only subscribe on authentication success
    cleanupFunctions.push(webSocket.addEventListener('authentication_success', handleAuthSuccess));

    // Listen for welcome message - ALWAYS subscribe if authenticated
    cleanupFunctions.push(
      webSocket.addEventListener('welcome', (message) => {
        if (message.authenticated) {
          try {
            // Try all subscription methods
            webSocket.subscribeToBtcPrice();
            webSocket.sendMessage({ type: 'subscribe', channel: 'BTC_PRICE' });
            webSocket.sendMessage({ type: 'subscribe', channel: 'price:btc' });
          } catch (error) {
            console.error('❌ Failed to subscribe from welcome:', error);
          }
        } else {
          console.log('⚠️ User not authenticated in welcome message');
        }
      }),
    );

    cleanupFunctions.push(webSocket.addEventListener('authentication_error', handleAuthError));

    // Listen for subscription events
    cleanupFunctions.push(webSocket.addEventListener('subscription_success', handleSubscriptionSuccess));

    // Listen for errors
    cleanupFunctions.push(webSocket.addEventListener('error', handleError));

    return () => {
      console.log('🧹 Cleaning up WebSocket event listeners');
      cleanupFunctions.forEach((cleanup) => cleanup());
    };
  }, []); // Setup listeners only once

  // Manual subscription controls with multiple fallbacks
  const subscribeToPrice = useCallback(() => {
    try {
      // Try all available subscription methods
      webSocket.subscribeToBtcPrice();
      webSocket.sendMessage({ type: 'subscribe', channel: 'BTC_PRICE' });
      webSocket.sendMessage({ type: 'subscribe', channel: 'price:btc' });
    } catch (error) {
      console.error('❌ Manual subscription failed:', error);
    }
  }, [webSocket]);

  const unsubscribeFromPrice = useCallback(() => {
    try {
      webSocket.unsubscribeFromBtcPrice();
      webSocket.sendMessage({ type: 'unsubscribe', channel: 'BTC_PRICE' });
      webSocket.sendMessage({ type: 'unsubscribe', channel: 'price:btc' });
    } catch (error) {
      console.error('❌ Unsubscription failed:', error);
    }
  }, [webSocket]);

  // Force subscription method - useful for debugging
  const forceSubscribeToBtc = useCallback(() => {
    if (webSocket.isConnected && webSocket.isAuthenticated) {
      subscribeToPrice();
    } else {
      console.warn('⚠️ Cannot force subscribe - WebSocket not connected or authenticated:', {
        connected: webSocket.isConnected,
        authenticated: webSocket.isAuthenticated,
      });
    }
  }, [webSocket.isConnected, webSocket.isAuthenticated, subscribeToPrice]);

  // Get price change information
  const getPriceChange = useCallback(() => {
    if (priceHistory.length < 2) return null;

    const current = priceHistory[priceHistory.length - 1];
    const previous = priceHistory[priceHistory.length - 2];

    const change = current.price - previous.price;
    const changePercent = (change / previous.price) * 100;

    return {
      change,
      changePercent,
      isPositive: change >= 0,
    };
  }, [priceHistory]);

  return {
    // WebSocket state
    isConnected: webSocket.isConnected,
    isAuthenticated: webSocket.isAuthenticated,
    authError: webSocket.authError,
    user: webSocket.user,

    // BTC price data
    btcPrice,
    lastUpdate,
    priceHistory,
    priceChange: getPriceChange(),

    // Actions
    subscribeToPrice,
    unsubscribeFromPrice,
    forceSubscribeToBtc,
    connect: webSocket.connect,
    disconnect: webSocket.disconnect,

    // Raw WebSocket instance for advanced usage
    webSocket,
  };
};
