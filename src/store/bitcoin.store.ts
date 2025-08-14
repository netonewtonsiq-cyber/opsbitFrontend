import BitcoinAPI from '@/api/Bitcoin';
import { toast } from 'sonner';
import { create } from 'zustand';

export interface IBitcoin {
  btcUsd: number;
  satUsd: number;
  sources: object[];
  fetchedAt: Date;
}

interface BitcoinState {
  bitcoin: IBitcoin | null;
  isLoading: boolean;
  error: string | null;
}

interface BitcoinActions {
  setBitcoin: (data: IBitcoin | null) => void;
  setLoading: (loading: boolean) => void;
  clearError: () => void;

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

export const useBitcoinStore = create<BitcoinStore>((set) => ({
  bitcoin: null,
  isLoading: false,
  error: null,

  setBitcoin: (bitcoin) => set({ bitcoin }),
  setLoading: (isLoading) => set({ isLoading }),
  clearError: () => set({ error: null }),

  get: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await BitcoinAPI.get();
      const data = response.data?.data as IBitcoin;
      set({ bitcoin: data || null, isLoading: false });
    } catch (error: unknown) {
      set({ isLoading: false, bitcoin: null, error: 'Erro ao buscar preço do Bitcoin' });
      toast.error(extractErrorMessage(error, 'Erro ao buscar preço do Bitcoin'));
    }
  },
}));
