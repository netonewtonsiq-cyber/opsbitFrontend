# Frontend WebSocket Connection Examples

This document shows how to connect to the WebSocket server from various frontend frameworks with authentication support.

## Authentication Required

**Important**: ALL channels now require authentication. This includes BTC price, instrument prices, and all user-specific channels. A valid JWT token is required to access any data.

## Connection URL

```
ws://localhost:8080/ws
```

or in production:

```
wss://yourdomain.com/ws
```

## Authentication Methods

### 1. Query Parameter (Recommended)

```javascript
const ws = new WebSocket('ws://localhost:8080/ws?token=your-jwt-token');
```

### 2. Authorization Header

```javascript
const ws = new WebSocket('ws://localhost:8080/ws', [], {
  headers: {
    Authorization: 'Bearer your-jwt-token',
  },
});
```

### 3. Custom Header

```javascript
const ws = new WebSocket('ws://localhost:8080/ws', [], {
  headers: {
    'X-Auth-Token': 'your-jwt-token',
  },
});
```

### 4. Post-Connection Authentication

```javascript
const ws = new WebSocket('ws://localhost:8080/ws');
ws.onopen = () => {
  ws.send(
    JSON.stringify({
      type: 'authenticate',
      token: 'your-jwt-token',
    }),
  );
};
```

## JavaScript/TypeScript Native WebSocket

### Basic Connection

```javascript
class CryptoBotWebSocket {
  constructor(url, token = null, userId = null) {
    this.url = url;
    this.token = token;
    this.userId = userId;
    this.ws = null;
    this.reconnectInterval = 5000;
    this.maxReconnectAttempts = 5;
    this.reconnectAttempts = 0;
    this.isAuthenticated = false;
    this.user = null;
  }

  connect() {
    // Build connection URL with token if available
    let connectionUrl = this.url;
    if (this.token) {
      const separator = this.url.includes('?') ? '&' : '?';
      connectionUrl = `${this.url}${separator}token=${encodeURIComponent(this.token)}`;
    }

    this.ws = new WebSocket(connectionUrl);

    this.ws.onopen = (event) => {
      console.log('Connected to CryptoBot WebSocket');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };

    this.ws.onclose = (event) => {
      console.log('WebSocket connection closed');
      this.reconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  handleMessage(message) {
    const { type, channel, data, connectionId, authenticated, user, error } = message;

    switch (type) {
      case 'welcome':
        console.log('Welcome message received:', {
          connectionId,
          authenticated,
          user: user || 'Not authenticated',
        });
        this.isAuthenticated = authenticated || false;
        this.user = user;
        this.onWelcome(message);
        break;

      case 'authentication_success':
        console.log('Authentication successful:', user);
        this.isAuthenticated = true;
        this.user = user;
        this.onAuthenticationSuccess(user);
        break;

      case 'authentication_error':
        console.error('Authentication failed:', error);
        this.isAuthenticated = false;
        this.user = null;
        this.onAuthenticationError(error);
        break;

      case 'subscription_success':
        console.log(`Successfully subscribed to ${message.channel}`);
        this.onSubscriptionSuccess(message);
        break;

      case 'error':
        console.error(`Error: ${error}`, message);
        this.onError(message);
        break;

      case 'channel_message':
        console.log(`Message from ${channel}:`, data);
        // Handle different channels
        if (channel === 'price:btc') {
          this.onBtcPriceUpdate(JSON.parse(data));
        } else if (channel.startsWith('price:instrument:')) {
          const instrumentName = channel.replace('price:instrument:', '');
          const priceData = JSON.parse(data);
          this.onInstrumentPriceUpdate(instrumentName, priceData);

          // Handle insurance parsed data if available
          if (priceData.parsed) {
            this.onInsuranceParsedUpdate(instrumentName, priceData.parsed);
          }
        }
        break;

      default:
        console.log('Unknown message type:', message);
    }
  }

  // Authenticate after connection (if not authenticated via token)
  authenticate(token) {
    this.token = token;
    this.send({ type: 'authenticate', token });
  }

  // Check if authenticated before making protected subscriptions
  requiresAuth(callback) {
    if (this.isAuthenticated) {
      callback();
    } else {
      console.warn('Authentication required for this action');
      this.onAuthenticationRequired && this.onAuthenticationRequired();
    }
  }

  // Subscribe to BTC price updates (requires auth)
  subscribeToBtcPrice() {
    this.requiresAuth(() => {
      this.send({ type: 'subscribe_btc_price' });
    });
  }

  unsubscribeFromBtcPrice() {
    this.send({ type: 'unsubscribe_btc_price' });
  }

  // Subscribe to specific instrument price updates (requires auth)
  subscribeToInstrument(instrumentName) {
    this.requiresAuth(() => {
      this.send({
        type: 'subscribe',
        instrumentName: instrumentName,
      });
    });
  }

  unsubscribeFromInstrument(instrumentName) {
    this.send({
      type: 'unsubscribe',
      instrumentName: instrumentName,
    });
  }

  // Subscribe to custom channel (checks if protected)
  subscribeToChannel(channel) {
    // Check if this is a protected channel pattern - all price channels now require auth
    const protectedPatterns = ['price:', 'user:', 'strategy:', 'portfolio:', 'alerts:'];
    const isProtected = protectedPatterns.some((pattern) => channel.startsWith(pattern));

    if (isProtected) {
      this.requiresAuth(() => {
        this.send({
          type: 'subscribe',
          channel: channel,
        });
      });
    } else {
      this.send({
        type: 'subscribe',
        channel: channel,
      });
    }
  }

  unsubscribeFromChannel(channel) {
    this.send({
      type: 'unsubscribe',
      channel: channel,
    });
  }

  send(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.error('WebSocket is not connected');
    }
  }

  reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      setTimeout(() => this.connect(), this.reconnectInterval);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }

  // Event handlers (override these in your implementation)
  onBtcPriceUpdate(priceData) {
    console.log('BTC Price Update:', priceData);
  }

  onInstrumentPriceUpdate(instrumentName, priceData) {
    console.log(`${instrumentName} Price Update:`, priceData);
  }

  onInsuranceParsedUpdate(instrumentName, parsedData) {
    console.log(`${instrumentName} Insurance Parsed Data:`, parsedData);
    // parsedData contains: instrument_name, underlying, strike, expiryDate,
    // expiryTimestamp, optionType, price, mark_price, bid_price, ask_price, delta
  }

  onWelcome(welcomeMessage) {
    console.log('Welcome:', welcomeMessage);
  }

  onAuthenticationSuccess(user) {
    console.log('Authenticated as:', user);
  }

  onAuthenticationError(error) {
    console.error('Authentication failed:', error);
  }

  onAuthenticationRequired() {
    console.warn('Authentication required for this action');
  }

  onSubscriptionSuccess(message) {
    console.log('Subscription successful:', message);
  }

  onError(errorMessage) {
    console.error('WebSocket error:', errorMessage);
  }
}

// Usage example with authentication
const authToken = 'your-jwt-token-here'; // Get this from your login system
const cryptoSocket = new CryptoBotWebSocket('ws://localhost:8080/ws', authToken);

// Override event handlers before connecting
cryptoSocket.onAuthenticationSuccess = (user) => {
  console.log('Authenticated as:', user.name);
  // Now you can subscribe to all channels (all require auth)
  cryptoSocket.subscribeToBtcPrice();
  cryptoSocket.subscribeToInstrument('BTC-PERPETUAL');
  cryptoSocket.subscribeToInstrument('ETH-PERPETUAL');
};

cryptoSocket.onAuthenticationError = (error) => {
  console.error('Auth failed:', error);
  // Handle authentication failure (redirect to login, etc.)
};

cryptoSocket.onBtcPriceUpdate = (priceData) => {
  document.getElementById('btc-price').textContent = `$${priceData.price}`;
};

cryptoSocket.onInstrumentPriceUpdate = (instrument, priceData) => {
  document.getElementById(`${instrument}-price`).textContent = `$${priceData.currentPrice}`;
};

cryptoSocket.onInsuranceParsedUpdate = (instrument, parsedData) => {
  // Update insurance/option specific data
  if (parsedData) {
    const strikeElement = document.getElementById(`${instrument}-strike`);
    const deltaElement = document.getElementById(`${instrument}-delta`);
    const expiryElement = document.getElementById(`${instrument}-expiry`);

    if (strikeElement) strikeElement.textContent = `Strike: $${parsedData.strike}`;
    if (deltaElement) deltaElement.textContent = `Delta: ${parsedData.delta}`;
    if (expiryElement) expiryElement.textContent = `Expiry: ${parsedData.expiryDate}`;
  }
};

// Connect and authenticate
cryptoSocket.connect();

// All subscriptions now require authentication - they should be done in onAuthenticationSuccess

// Alternative: Authenticate after connection
// const cryptoSocket = new CryptoBotWebSocket('ws://localhost:8080/ws');
// cryptoSocket.connect();
// cryptoSocket.authenticate('your-jwt-token-here');
```

## React Hook Example

```jsx
import { useState, useEffect, useRef, useCallback } from 'react';

export const useWebSocket = (url, token = null, userId = null) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [lastMessage, setLastMessage] = useState(null);
  const [btcPrice, setBtcPrice] = useState(null);
  const [instrumentPrices, setInstrumentPrices] = useState({});
  const [instrumentParsedData, setInstrumentParsedData] = useState({});
  const [authError, setAuthError] = useState(null);

  const ws = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);

  const connect = useCallback(() => {
    // Build connection URL with token if available
    let connectionUrl = url;
    if (token) {
      const separator = url.includes('?') ? '&' : '?';
      connectionUrl = `${url}${separator}token=${encodeURIComponent(token)}`;
    }

    ws.current = new WebSocket(connectionUrl);

    ws.current.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      reconnectAttempts.current = 0;
    };

    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setLastMessage(message);

      switch (message.type) {
        case 'welcome':
          setIsAuthenticated(message.authenticated || false);
          setUser(message.user || null);
          break;

        case 'authentication_success':
          setIsAuthenticated(true);
          setUser(message.user);
          setAuthError(null);
          break;

        case 'authentication_error':
          setIsAuthenticated(false);
          setUser(null);
          setAuthError(message.error);
          break;

        case 'channel_message':
          if (message.channel === 'price:btc') {
            setBtcPrice(JSON.parse(message.data));
          } else if (message.channel.startsWith('price:instrument:')) {
            const instrumentName = message.channel.replace('price:instrument:', '');
            const priceData = JSON.parse(message.data);

            setInstrumentPrices((prev) => ({
              ...prev,
              [instrumentName]: priceData,
            }));

            // Handle insurance parsed data if available
            if (priceData.parsed) {
              setInstrumentParsedData((prev) => ({
                ...prev,
                [instrumentName]: priceData.parsed,
              }));
            }
          }
          break;

        case 'error':
          console.error('WebSocket error:', message);
          break;
      }
    };

    ws.current.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);

      // Reconnect logic
      if (reconnectAttempts.current < 5) {
        reconnectAttempts.current++;
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 5000);
      }
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }, [url, token, userId]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (ws.current) {
      ws.current.close();
    }
  }, []);

  const sendMessage = useCallback((message) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    }
  }, []);

  const authenticate = useCallback(
    (authToken) => {
      sendMessage({ type: 'authenticate', token: authToken });
    },
    [sendMessage],
  );

  const subscribeToBtcPrice = useCallback(() => {
    if (isAuthenticated) {
      sendMessage({ type: 'subscribe_btc_price' });
    } else {
      console.warn('Authentication required to subscribe to BTC price');
    }
  }, [sendMessage, isAuthenticated]);

  const subscribeToInstrument = useCallback(
    (instrumentName) => {
      if (isAuthenticated) {
        sendMessage({ type: 'subscribe', instrumentName });
      } else {
        console.warn('Authentication required to subscribe to instrument prices');
      }
    },
    [sendMessage, isAuthenticated],
  );

  const unsubscribeFromInstrument = useCallback(
    (instrumentName) => {
      sendMessage({ type: 'unsubscribe', instrumentName });
    },
    [sendMessage],
  );

  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    isAuthenticated,
    user,
    authError,
    lastMessage,
    btcPrice,
    instrumentPrices,
    instrumentParsedData,
    authenticate,
    subscribeToBtcPrice,
    subscribeToInstrument,
    unsubscribeFromInstrument,
    sendMessage,
  };
};

// React Component Example
export const CryptoPriceDisplay = ({ authToken }) => {
  const {
    isConnected,
    isAuthenticated,
    user,
    authError,
    btcPrice,
    instrumentPrices,
    instrumentParsedData,
    subscribeToBtcPrice,
    subscribeToInstrument,
  } = useWebSocket('ws://localhost:8080/ws', authToken);

  useEffect(() => {
    if (isAuthenticated) {
      // Subscribe to all channels after authentication (all require auth now)
      subscribeToBtcPrice();
      subscribeToInstrument('BTC-PERPETUAL');
      subscribeToInstrument('ETH-PERPETUAL');
    }
  }, [isAuthenticated, subscribeToBtcPrice, subscribeToInstrument]);

  return (
    <div>
      <div>
        <p>Connection: {isConnected ? '🟢 Connected' : '🔴 Disconnected'}</p>
        <p>Authentication: {isAuthenticated ? `🟢 ${user?.name || 'Authenticated'}` : '🔴 Not authenticated'}</p>
        {authError && <p style={{ color: 'red' }}>Auth Error: {authError}</p>}
      </div>

      <div>
        <h3>BTC Price {!isAuthenticated && '(Requires Authentication)'}:</h3>
        {isAuthenticated && btcPrice ? (
          <div>
            <h3>BTC Price: ${btcPrice.price}</h3>
            <small>Last updated: {new Date(btcPrice.timestamp).toLocaleString()}</small>
          </div>
        ) : (
          <p style={{ color: 'orange' }}>Please authenticate to see BTC price</p>
        )}
      </div>

      <div>
        <h3>Instrument Prices {!isAuthenticated && '(Requires Authentication)'}:</h3>
        {isAuthenticated ? (
          Object.entries(instrumentPrices).map(([instrument, data]) => {
            const parsedData = instrumentParsedData[instrument];
            return (
              <div key={instrument} style={{ marginBottom: '16px', padding: '8px', border: '1px solid #ccc' }}>
                <h4>{instrument}</h4>
                <p>Current Price: ${data.currentPrice || data.price}</p>
                {data.previousPrice && <p>Previous Price: ${data.previousPrice}</p>}
                <small>
                  Source: {data.source} | Last Updated: {new Date(data.changedAt).toLocaleString()}
                </small>

                {parsedData && (
                  <div style={{ marginTop: '8px', fontSize: '0.9em', color: '#666' }}>
                    <strong>Insurance Details:</strong>
                    <br />
                    Strike: ${parsedData.strike}
                    <br />
                    Underlying: {parsedData.underlying}
                    <br />
                    Option Type: {parsedData.optionType}
                    <br />
                    Expiry: {parsedData.expiryDate}
                    <br />
                    Delta: {parsedData.delta}
                    {parsedData.mark_price && (
                      <>
                        <br />
                        Mark Price: ${parsedData.mark_price}
                      </>
                    )}
                    {parsedData.bid_price && (
                      <>
                        <br />
                        Bid Price: ${parsedData.bid_price}
                      </>
                    )}
                    {parsedData.ask_price && (
                      <>
                        <br />
                        Ask Price: ${parsedData.ask_price}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p style={{ color: 'orange' }}>Please authenticate to see instrument prices</p>
        )}
      </div>
    </div>
  );
};
```

## Vue.js 3 Composition API Example

```vue
<template>
  <div>
    <div>Status: {{ isConnected ? 'Connected' : 'Disconnected' }}</div>

    <div v-if="btcPrice">
      <h3>BTC Price: ${{ btcPrice.price }}</h3>
      <small>Last updated: {{ formatDate(btcPrice.timestamp) }}</small>
    </div>

    <div>
      <h3>Instrument Prices:</h3>
      <div v-for="(data, instrument) in instrumentPrices" :key="instrument">
        {{ instrument }}: ${{ data.price }}
        <small>({{ formatDate(data.timestamp) }})</small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const isConnected = ref(false);
const isAuthenticated = ref(false);
const user = ref(null);
const authError = ref(null);
const btcPrice = ref(null);
const instrumentPrices = ref({});

let ws = null;
let reconnectTimeout = null;
let reconnectAttempts = 0;
const authToken = 'your-jwt-token-here'; // Get from your auth system

const connect = () => {
  // Include token in connection URL
  ws = new WebSocket(`ws://localhost:8080/ws?token=${encodeURIComponent(authToken)}`);

  ws.onopen = () => {
    console.log('WebSocket connected');
    isConnected.value = true;
    reconnectAttempts = 0;
  };

  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);

    switch (message.type) {
      case 'welcome':
        isAuthenticated.value = message.authenticated || false;
        user.value = message.user || null;
        break;

      case 'authentication_success':
        isAuthenticated.value = true;
        user.value = message.user;
        authError.value = null;
        // Subscribe to channels after successful authentication
        subscribeToBtcPrice();
        subscribeToInstrument('BTC-PERPETUAL');
        break;

      case 'authentication_error':
        isAuthenticated.value = false;
        user.value = null;
        authError.value = message.error;
        break;

      case 'channel_message':
        if (message.channel === 'price:btc') {
          btcPrice.value = JSON.parse(message.data);
        } else if (message.channel.startsWith('price:instrument:')) {
          const instrumentName = message.channel.replace('price:instrument:', '');
          instrumentPrices.value[instrumentName] = JSON.parse(message.data);
        }
        break;
    }
  };

  ws.onclose = () => {
    console.log('WebSocket disconnected');
    isConnected.value = false;

    if (reconnectAttempts < 5) {
      reconnectAttempts++;
      reconnectTimeout = setTimeout(() => {
        connect();
      }, 5000);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
};

const sendMessage = (message) => {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
};

const subscribeToBtcPrice = () => {
  sendMessage({ type: 'subscribe_btc_price' });
};

const subscribeToInstrument = (instrumentName) => {
  sendMessage({ type: 'subscribe', instrumentName });
};

const formatDate = (timestamp) => {
  return new Date(timestamp).toLocaleString();
};

onMounted(() => {
  connect();
});

onUnmounted(() => {
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout);
  }
  if (ws) {
    ws.close();
  }
});
</script>
```

## Angular Service Example

```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface PriceData {
  price: number;
  timestamp: string;
}

@Injectable({
  providedIn: 'root',
})
export class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectInterval = 5000;

  // Observables
  private isConnectedSubject = new BehaviorSubject<boolean>(false);
  private btcPriceSubject = new BehaviorSubject<PriceData | null>(null);
  private instrumentPricesSubject = new BehaviorSubject<{ [key: string]: PriceData }>({});

  public isConnected$ = this.isConnectedSubject.asObservable();
  public btcPrice$ = this.btcPriceSubject.asObservable();
  public instrumentPrices$ = this.instrumentPricesSubject.asObservable();

  constructor() {
    this.connect();
  }

  private connect(): void {
    this.ws = new WebSocket('ws://localhost:8080/ws');

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.isConnectedSubject.next(true);
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.isConnectedSubject.next(false);
      this.reconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  private handleMessage(message: any): void {
    if (message.type === 'channel_message') {
      if (message.channel === 'price:btc') {
        this.btcPriceSubject.next(JSON.parse(message.data));
      } else if (message.channel.startsWith('price:instrument:')) {
        const instrumentName = message.channel.replace('price:instrument:', '');
        const currentPrices = this.instrumentPricesSubject.value;
        this.instrumentPricesSubject.next({
          ...currentPrices,
          [instrumentName]: JSON.parse(message.data),
        });
      }
    }
  }

  private reconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => this.connect(), this.reconnectInterval);
    }
  }

  public subscribeToBtcPrice(): void {
    this.sendMessage({ type: 'subscribe_btc_price' });
  }

  public subscribeToInstrument(instrumentName: string): void {
    this.sendMessage({ type: 'subscribe', instrumentName });
  }

  public unsubscribeFromInstrument(instrumentName: string): void {
    this.sendMessage({ type: 'unsubscribe', instrumentName });
  }

  private sendMessage(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
    }
  }
}
```

## Testing WebSocket Connection

You can test the WebSocket connection using browser developer tools:

```javascript
// Open browser console and run:
const ws = new WebSocket('ws://localhost:8080/ws');

ws.onopen = () => {
  console.log('Connected!');

  // All subscriptions now require authentication - subscribe after auth success
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  console.log('Message received:', message);

  if (message.type === 'authentication_success') {
    // Now you can subscribe to channels
    ws.send(JSON.stringify({ type: 'subscribe_btc_price' }));
    ws.send(
      JSON.stringify({
        type: 'subscribe',
        instrumentName: 'BTC-PERPETUAL',
      }),
    );
  }
};
```

## Available Channels (All Require Authentication)

- `price:btc` - Bitcoin price updates (requires auth)
- `price:instrument:{instrumentName}` - Specific instrument price updates with insurance data (requires auth)
- Custom channels can be created by your backend services (auth requirements depend on channel pattern)

### Insurance Parsed Data Structure

When you subscribe to `price:instrument:{instrumentName}` channels, you'll receive price updates that include a `parsed` field with detailed insurance/option data:

```json
{
  "source": "BYBIT" | "DERIBIT",
  "instrumentName": "BTC-29MAR24-65000-P",
  "previousPrice": 1500.50,
  "currentPrice": 1520.75,
  "changedAt": "2024-01-15T10:30:00.000Z",
  "parsed": {
    "instrument_name": "BTC-29MAR24-65000-P",
    "underlying": "BTC",
    "strike": 65000,
    "expiryDate": "29MAR24",
    "expiryTimestamp": 1711699200000,
    "optionType": "P",
    "price": 1520.75,
    "mark_price": 1520.50,
    "bid_price": 1515.00,
    "ask_price": 1525.00,
    "delta": -0.25
  }
}
```

**Parsed Data Fields:**

- `instrument_name`: Full instrument identifier
- `underlying`: Base asset (e.g., "BTC", "ETH")
- `strike`: Strike price of the option
- `expiryDate`: Human-readable expiry date
- `expiryTimestamp`: Unix timestamp of expiry
- `optionType`: "P" for Put, "C" for Call
- `price`: Current option price
- `mark_price`: Mark price (if available)
- `bid_price`: Bid price (if available)
- `ask_price`: Ask price (if available)
- `delta`: Option delta (if available)

## Message Types

### Client to Server:

- `subscribe_btc_price` - Subscribe to BTC price updates
- `unsubscribe_btc_price` - Unsubscribe from BTC price updates
- `subscribe` with `instrumentName` - Subscribe to instrument price updates
- `unsubscribe` with `instrumentName` - Unsubscribe from instrument price updates
- `subscribe` with `channel` - Subscribe to custom channel
- `unsubscribe` with `channel` - Unsubscribe from custom channel

### Server to Client:

- `welcome` - Initial connection message with auth status
- `authentication_success` - Successful authentication
- `authentication_error` - Authentication failure
- `subscription_success` - Successful channel subscription
- `error` - General error (e.g., auth required for protected channel)
- `channel_message` - Data from subscribed channels

## Authentication Summary

### Protected vs Public Channels

**Public Channels** (No authentication required):

- None - All channels now require authentication

**Protected Channels** (Authentication required):

- `price:*` - All price data (BTC + instruments)
- `user:*` - User-specific channels
- `strategy:*` - Strategy-related channels
- `portfolio:*` - Portfolio data channels
- `alerts:*` - User alert channels

### Authentication Flow

1. **Connect** with token (recommended):

   ```javascript
   const ws = new WebSocket('ws://localhost:8080/ws?token=your-jwt-token');
   ```

2. **Or authenticate after connection**:

   ```javascript
   ws.send(JSON.stringify({ type: 'authenticate', token: 'your-jwt-token' }));
   ```

3. **Listen for auth status**:

   ```javascript
   ws.onmessage = (event) => {
     const message = JSON.parse(event.data);
     if (message.type === 'authentication_success') {
       // Now you can subscribe to protected channels
     }
   };
   ```

4. **Subscribe to channels** (all require auth):

   ```javascript
   // BTC price - requires auth
   ws.send(JSON.stringify({ type: 'subscribe_btc_price' }));

   // Instrument prices - requires auth
   ws.send(
     JSON.stringify({
       type: 'subscribe',
       instrumentName: 'BTC-PERPETUAL',
     }),
   );
   ```

### Error Handling

If you try to subscribe to a protected channel without authentication, you'll receive:

```json
{
  "type": "error",
  "error": "Authentication required",
  "message": "Channel \"price:instrument:BTC-PERPETUAL\" requires authentication. Please provide a valid token.",
  "channel": "price:instrument:BTC-PERPETUAL"
}
```
