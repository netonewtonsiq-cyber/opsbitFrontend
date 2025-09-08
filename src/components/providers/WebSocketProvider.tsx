'use client';

import { useAuthenticatedWebSocket } from '@/hooks/useAuthenticatedWebSocket';
import { FormatNumberToLocaleString } from '@/lib/formatters/currency';
import React, { createContext, useContext, useEffect } from 'react';

interface WebSocketContextType {
  isConnected: boolean;
  isAuthenticated: boolean;
  btcPrice: {
    price: number;
    timestamp: string;
    source?: string;
    previousPrice?: number;
  } | null;
  priceChange: {
    change: number;
    changePercent: number;
    isPositive: boolean;
  } | null;
  connect: () => void;
  disconnect: () => void;
  subscribeToBtcPrice: () => void;
  unsubscribeFromBtcPrice: () => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const useWebSocketContext = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocketContext must be used within a WebSocketProvider');
  }
  return context;
};

interface WebSocketProviderProps {
  children: React.ReactNode;
  autoConnect?: boolean;
  autoSubscribeToBtc?: boolean;
}

/**
 * WebSocket Provider Component
 *
 * Automatically manages WebSocket connections for authenticated users
 * and provides real-time BTC price updates to the entire application.
 *
 * Usage:
 * ```tsx
 * function App() {
 *   return (
 *     <WebSocketProvider>
 *       <YourComponents />
 *     </WebSocketProvider>
 *   );
 * }
 * ```
 */
export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({
  children,
  autoConnect = true,
  autoSubscribeToBtc = true,
}) => {
  const webSocket = useAuthenticatedWebSocket({
    autoConnect,
    autoSubscribeToBtc,
  });

  // Log connection status changes for debugging
  useEffect(() => {
    if (webSocket.isConnected && webSocket.isWebSocketAuthenticated) {
      console.log('✅ WebSocket connected and authenticated');
    } else if (webSocket.isConnected && !webSocket.isWebSocketAuthenticated) {
      console.log('🔗 WebSocket connected but not authenticated');
    } else {
      console.log('❌ WebSocket disconnected');
    }
  }, [webSocket.isConnected, webSocket.isWebSocketAuthenticated]);

  // Log price updates for debugging
  useEffect(() => {
    if (webSocket.btcPrice) {
      console.log('💰 BTC Price Update:', {
        price: webSocket.btcPrice.price,
        change: webSocket.priceChange?.change,
        changePercent: webSocket.priceChange?.changePercent,
      });
    }
  }, [webSocket.btcPrice, webSocket.priceChange]);

  const contextValue: WebSocketContextType = {
    isConnected: webSocket.isConnected,
    isAuthenticated: webSocket.isWebSocketAuthenticated,
    btcPrice: webSocket.btcPrice,
    priceChange: webSocket.priceChange,
    connect: webSocket.connect,
    disconnect: webSocket.disconnect,
    subscribeToBtcPrice: webSocket.subscribeToBtcPrice,
    unsubscribeFromBtcPrice: webSocket.unsubscribeFromBtcPrice,
  };

  return <WebSocketContext.Provider value={contextValue}>{children}</WebSocketContext.Provider>;
};

/**
 * Optional status component to show WebSocket connection status
 * Useful for debugging or showing connection status to users
 */
export const WebSocketStatus: React.FC = () => {
  const { isConnected, isAuthenticated, btcPrice, priceChange } = useWebSocketContext();

  if (!isConnected) {
    return (
      <div className="flex items-center gap-2 text-sm text-red-600">
        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
        WebSocket Disconnected
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2 text-sm text-yellow-600">
        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
        WebSocket Not Authenticated
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="flex items-center gap-2 text-green-600">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        Live Prices
      </div>
      {btcPrice && (
        <div className="flex items-center gap-2">
          <span className="font-medium">BTC:</span>
          <span className="font-mono">${FormatNumberToLocaleString(btcPrice.price)}</span>
          {priceChange && (
            <span className={`text-xs ${priceChange.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {priceChange.isPositive ? '+' : ''}
              {priceChange.changePercent?.toFixed(2)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
};
