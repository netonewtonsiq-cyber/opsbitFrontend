import { useCallback, useEffect, useRef, useState } from 'react';

export interface WebSocketMessage {
  type: string;
  channel?: string;
  data?: string;
  connectionId?: string;
  authenticated?: boolean;
  user?: Record<string, unknown>;
  error?: string;
  instrumentName?: string;
  token?: string;
}

export interface WebSocketConfig {
  url: string;
  token?: string | null;
  autoConnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export interface WebSocketState {
  isConnected: boolean;
  isAuthenticated: boolean;
  user: Record<string, unknown> | null;
  authError: string | null;
  lastMessage: WebSocketMessage | null;
  connectionId: string | null;
}

export const useWebSocket = (config: WebSocketConfig) => {
  const { url, token, autoConnect = true, reconnectInterval = 5000, maxReconnectAttempts = 5 } = config;

  // State
  const [state, setState] = useState<WebSocketState>({
    isConnected: false,
    isAuthenticated: false,
    user: null,
    authError: null,
    lastMessage: null,
    connectionId: null,
  });

  // Refs
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const eventListeners = useRef<Map<string, ((message: WebSocketMessage) => void)[]>>(new Map());

  // Build connection URL with token
  const getConnectionUrl = useCallback(() => {
    if (!token) return url;
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}token=${encodeURIComponent(token)}`;
  }, [url, token]);

  // Event listener management
  const addEventListener = useCallback((eventType: string, callback: (message: WebSocketMessage) => void) => {
    const listeners = eventListeners.current.get(eventType) || [];
    listeners.push(callback);
    eventListeners.current.set(eventType, listeners);

    // Return cleanup function
    return () => {
      const currentListeners = eventListeners.current.get(eventType) || [];
      const index = currentListeners.indexOf(callback);
      if (index > -1) {
        currentListeners.splice(index, 1);
        eventListeners.current.set(eventType, currentListeners);
      }
    };
  }, []);

  // Emit events to listeners
  const emitEvent = useCallback((eventType: string, message: WebSocketMessage) => {
    const listeners = eventListeners.current.get(eventType) || [];
    listeners.forEach((callback) => callback(message));
  }, []);

  // Handle incoming messages
  const handleMessage = useCallback(
    (message: WebSocketMessage) => {
      setState((prev) => ({ ...prev, lastMessage: message }));

      switch (message.type) {
        case 'welcome':
          setState((prev) => ({
            ...prev,
            isAuthenticated: message.authenticated || false,
            user: message.user || null,
            connectionId: message.connectionId || null,
            authError: null,
          }));
          emitEvent('welcome', message);
          break;

        case 'authentication_success':
          setState((prev) => ({
            ...prev,
            isAuthenticated: true,
            user: message.user || null,
            authError: null,
          }));
          emitEvent('authentication_success', message);
          break;

        case 'authentication_error':
          setState((prev) => ({
            ...prev,
            isAuthenticated: false,
            user: null,
            authError: message.error || 'Authentication failed',
          }));
          emitEvent('authentication_error', message);
          break;

        case 'subscription_success':
          emitEvent('subscription_success', message);
          break;

        case 'error':
          emitEvent('error', message);
          break;

        case 'channel_message':
          emitEvent('channel_message', message);
          emitEvent(`channel:${message.channel}`, message);
          break;

        default:
          emitEvent('unknown', message);
      }
    },
    [emitEvent],
  );

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (!token && url.includes('localhost')) {
      return;
    }

    const connectionUrl = getConnectionUrl();

    ws.current = new WebSocket(connectionUrl);

    ws.current.onopen = () => {
      setState((prev) => ({ ...prev, isConnected: true, authError: null }));
      reconnectAttempts.current = 0;
    };

    ws.current.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        handleMessage(message);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.current.onclose = () => {
      setState((prev) => ({
        ...prev,
        isConnected: false,
        isAuthenticated: false,
        user: null,
        connectionId: null,
      }));

      // Attempt to reconnect
      if (reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++;
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, reconnectInterval);
      } else {
        console.error('Max reconnection attempts reached');
      }
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }, [getConnectionUrl, handleMessage, maxReconnectAttempts, reconnectInterval, token, url]);

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (ws.current) {
      ws.current.close(1000, 'Manual disconnect');
      ws.current = null;
    }
  }, []);

  // Send message
  const sendMessage = useCallback((message: Omit<WebSocketMessage, 'type'> & { type: string }) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
      return true;
    } else {
      console.error('WebSocket is not connected');
      return false;
    }
  }, []);

  // Authenticate (if not done via URL)
  const authenticate = useCallback(
    (authToken: string) => {
      return sendMessage({ type: 'authenticate', token: authToken });
    },
    [sendMessage],
  );

  // Check if authenticated before protected operations
  const requireAuth = useCallback(
    (callback: () => void) => {
      if (state.isAuthenticated) {
        callback();
      } else {
        emitEvent('authentication_required', { type: 'authentication_required' });
      }
    },
    [state.isAuthenticated, emitEvent],
  );

  // Subscribe to channel
  const subscribe = useCallback(
    (channel: string) => {
      return sendMessage({ type: 'subscribe', channel });
    },
    [sendMessage],
  );

  // Unsubscribe from channel
  const unsubscribe = useCallback(
    (channel: string) => {
      return sendMessage({ type: 'unsubscribe', channel });
    },
    [sendMessage],
  );

  // Subscribe to instrument
  const subscribeToInstrument = useCallback(
    (instrumentName: string) => {
      requireAuth(() => {
        sendMessage({ type: 'subscribe', instrumentName });
      });
    },
    [sendMessage, requireAuth],
  );

  // Unsubscribe from instrument
  const unsubscribeFromInstrument = useCallback(
    (instrumentName: string) => {
      return sendMessage({ type: 'unsubscribe', instrumentName });
    },
    [sendMessage],
  );

  // Subscribe to BTC price
  const subscribeToBtcPrice = useCallback(() => {
    requireAuth(() => {
      sendMessage({ type: 'subscribe_btc_price' });
    });
  }, [sendMessage, requireAuth]);

  // Unsubscribe from BTC price
  const unsubscribeFromBtcPrice = useCallback(() => {
    return sendMessage({ type: 'unsubscribe_btc_price' });
  }, [sendMessage]);

  // Auto-connect effect
  useEffect(() => {
    if (autoConnect && token) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, token, connect, disconnect]); // Removed connect and disconnect from dependencies to prevent re-connections

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  return {
    // State
    ...state,

    // Actions
    connect,
    disconnect,
    sendMessage,
    authenticate,
    subscribe,
    unsubscribe,
    subscribeToInstrument,
    unsubscribeFromInstrument,
    subscribeToBtcPrice,
    unsubscribeFromBtcPrice,

    // Event listeners
    addEventListener,

    // Utils
    requireAuth,
  };
};
