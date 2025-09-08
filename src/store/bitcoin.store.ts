import BitcoinAPI from '@/api/Bitcoin';
import { toast } from 'sonner';
import { create } from 'zustand';

export interface IBitcoinSource {
  name: string;
  price: number;
  timestamp: string;
}

export interface IBitcoin {
  btcUsd: number;
  satUsd: number;
  sources: IBitcoinSource[];
  fetchedAt: Date;
}

export interface IPriceUpdate {
  price: number;
  timestamp: string;
  source?: string;
  previousPrice?: number;
  changePercent?: number;
}

interface BitcoinState {
  bitcoin: IBitcoin | null;
  isLoading: boolean;
  error: string | null;

  // Real-time WebSocket state
  isConnectedToWebSocket: boolean;
  lastWebSocketUpdate: Date | null;
  priceHistory: IPriceUpdate[];
}

interface BitcoinActions {
  setBitcoin: (data: IBitcoin | null) => void;
  setLoading: (loading: boolean) => void;
  clearError: () => void;

  // WebSocket actions
  setWebSocketConnected: (connected: boolean) => void;
  updatePriceFromWebSocket: (priceData: IPriceUpdate) => void;
  addToPriceHistory: (priceData: IPriceUpdate) => void;
  clearPriceHistory: () => void;

  // API actions
  get: () => Promise<void>;
}

type BitcoinStore = BitcoinState & BitcoinActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const useBitcoinStore = create<BitcoinStore>((set, get) => ({
  bitcoin: null,
  isLoading: false,
  error: null,

  // WebSocket state
  isConnectedToWebSocket: false,
  lastWebSocketUpdate: null,
  priceHistory: [],

  setBitcoin: (bitcoin) => set({ bitcoin }),
  setLoading: (isLoading) => set({ isLoading }),
  clearError: () => set({ error: null }),

  // WebSocket actions
  setWebSocketConnected: (isConnectedToWebSocket) => set({ isConnectedToWebSocket }),

  updatePriceFromWebSocket: (priceData) => {
    const { bitcoin: currentBitcoin } = get();

    // Calculate price change if we have previous data
    let changePercent = 0;
    if (currentBitcoin && priceData.previousPrice) {
      changePercent = ((priceData.price - priceData.previousPrice) / priceData.previousPrice) * 100;
    }

    // Create updated Bitcoin data
    const updatedBitcoin: IBitcoin = {
      btcUsd: priceData.price,
      satUsd: priceData.price / 100000000, // Convert BTC to SAT price
      sources: [
        {
          name: priceData.source || 'WebSocket',
          price: priceData.price,
          timestamp: priceData.timestamp,
        },
      ],
      fetchedAt: new Date(priceData.timestamp),
    };

    // Add to price history with change calculation
    const historyEntry: IPriceUpdate = {
      ...priceData,
      changePercent,
    };

    set((state) => ({
      bitcoin: updatedBitcoin,
      lastWebSocketUpdate: new Date(),
      priceHistory: [...state.priceHistory, historyEntry].slice(-100), // Keep last 100 entries
      error: null, // Clear any previous errors when we get new data
    }));
  },

  addToPriceHistory: (priceData) => {
    set((state) => ({
      priceHistory: [...state.priceHistory, priceData].slice(-100), // Keep last 100 entries
    }));
  },

  clearPriceHistory: () => set({ priceHistory: [] }),

  // API actions
  get: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await BitcoinAPI.get();
      const data = response.data?.data as IBitcoin;

      // Update the bitcoin data
      set({ bitcoin: data || null, isLoading: false });

      // If we have price data, add it to history
      if (data) {
        const priceUpdate: IPriceUpdate = {
          price: data.btcUsd,
          timestamp: new Date(data.fetchedAt).toISOString(),
          source: 'REST API',
        };

        set((state) => ({
          priceHistory: [...state.priceHistory, priceUpdate].slice(-100),
        }));
      }
    } catch (error: unknown) {
      set({ isLoading: false, bitcoin: null, error: 'Erro ao buscar preço do Bitcoin' });
      toast.error(extractErrorMessage(error, 'Erro ao buscar preço do Bitcoin'));
    }
  },
}));
