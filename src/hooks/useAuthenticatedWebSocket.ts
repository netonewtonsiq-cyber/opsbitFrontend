import { getAndSetToken } from '@/api';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserStore } from '@/store/userStore';
import { useCallback, useEffect, useState } from 'react';
import { useBitcoinWebSocket } from './useBitcoinWebSocket';

export interface UseAuthenticatedWebSocketConfig {
  autoConnect?: boolean;
  autoSubscribeToBtc?: boolean;
  wsUrl?: string;
}

/**
 * Main hook for authenticated WebSocket connections
 * Automatically manages connection based on authentication state
 * Integrates with existing auth system and Bitcoin store
 */
export const useAuthenticatedWebSocket = (config: UseAuthenticatedWebSocketConfig = {}) => {
  const { autoSubscribeToBtc = true, wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080/ws' } = config;

  // Get user state to check authentication
  const { user } = useUserStore();

  // Get Bitcoin store actions
  const { setWebSocketConnected, updatePriceFromWebSocket } = useBitcoinStore();

  // Get token from localStorage
  const getToken = useCallback(async () => {
    try {
      const token = await getAndSetToken();
      return token;
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }, []);

  // Determine if user is authenticated - use more stable check
  const isAuthenticated = !!user && !!user._id;

  // Get token for WebSocket connection
  const [token, setToken] = useState<string | null>(null);

  // Load token when component mounts or user state changes
  useEffect(() => {
    if (isAuthenticated && !token) {
      // Only fetch token if we don't already have one
      getToken().then((newToken) => {
        if (newToken) {
          setToken(newToken);
        }
      });
    } else if (!isAuthenticated) {
      setToken(null);
    }
  }, [isAuthenticated, getToken, token]); // Include token to prevent unnecessary refetches

  // Initialize Bitcoin WebSocket with token
  const bitcoinWebSocket = useBitcoinWebSocket({
    token,
    autoSubscribe: autoSubscribeToBtc && isAuthenticated,
    wsUrl,
  });

  // Update Bitcoin store when WebSocket connection state changes
  useEffect(() => {
    setWebSocketConnected(bitcoinWebSocket.isConnected && bitcoinWebSocket.isAuthenticated);
  }, [bitcoinWebSocket.isConnected, bitcoinWebSocket.isAuthenticated, setWebSocketConnected]);

  // Update Bitcoin store when price updates come in
  useEffect(() => {
    if (bitcoinWebSocket.btcPrice) {
      updatePriceFromWebSocket({
        price: bitcoinWebSocket.btcPrice.price,
        timestamp: bitcoinWebSocket.btcPrice.timestamp,
        source: bitcoinWebSocket.btcPrice.source || 'WebSocket',
        previousPrice: bitcoinWebSocket.btcPrice.previousPrice,
      });
    }
  }, [bitcoinWebSocket.btcPrice, updatePriceFromWebSocket]);

  // Manual control functions
  const connect = useCallback(() => {
    if (token) {
      bitcoinWebSocket.connect();
    } else {
      console.warn('Cannot connect: No authentication token available');
    }
  }, [bitcoinWebSocket, token]);

  const disconnect = useCallback(() => {
    bitcoinWebSocket.disconnect();
  }, [bitcoinWebSocket]);

  const subscribeToBtcPrice = useCallback(() => {
    if (bitcoinWebSocket.isAuthenticated) {
      bitcoinWebSocket.subscribeToPrice();
    } else {
      console.warn('Cannot subscribe: WebSocket not authenticated');
    }
  }, [bitcoinWebSocket]);

  const unsubscribeFromBtcPrice = useCallback(() => {
    bitcoinWebSocket.unsubscribeFromPrice();
  }, [bitcoinWebSocket]);

  const forceSubscribeToBtc = useCallback(() => {
    bitcoinWebSocket.forceSubscribeToBtc();
  }, [bitcoinWebSocket]);

  return {
    // Authentication state
    isAuthenticated,
    user,
    token: !!token,

    // WebSocket state
    isConnected: bitcoinWebSocket.isConnected,
    isWebSocketAuthenticated: bitcoinWebSocket.isAuthenticated,
    authError: bitcoinWebSocket.authError,

    // BTC price data
    btcPrice: bitcoinWebSocket.btcPrice,
    lastUpdate: bitcoinWebSocket.lastUpdate,
    priceChange: bitcoinWebSocket.priceChange,
    priceHistory: bitcoinWebSocket.priceHistory,

    // Connection controls
    connect,
    disconnect,
    subscribeToBtcPrice,
    unsubscribeFromBtcPrice,
    forceSubscribeToBtc,

    // Raw WebSocket instance for advanced usage
    webSocket: bitcoinWebSocket.webSocket,
  };
};
