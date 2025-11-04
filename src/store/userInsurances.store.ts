import UserInsurancesAPI from '@/api/UserInsurances';
import { ModeEnum } from '@/app/seguros/components/SeguroTab/components/ConfigurationsForm';
import { IInsurance } from '@/types/Insurances';
import { IUserInsurances } from '@/types/UserInsurances';
import { toast } from 'sonner';
import { create } from 'zustand';

interface UserInsurancesState {
  userInsurances: IUserInsurances[];
  isLoading: boolean;
  count: number;
}

interface UserInsurancesActions {
  setUserInsurances: (userInsurances: IUserInsurances[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: (params?: Record<string, unknown>) => Promise<void>;
  buy: (
    payload: Partial<IInsurance> & {
      protectionPercent: number;
      userIntegrationId?: string;
      contractsToBuy?: number;
      selectedInsuranceId?: string;
      analysisInfos: {
        totalGuarantees: number;
        settlementPriceUsd: number;
        mode: ModeEnum;
      }
    },
  ) => Promise<boolean>;
  sell: (payload: Partial<IUserInsurances>) => Promise<boolean>;
}

type UserInsurancesStore = UserInsurancesState & UserInsurancesActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const useUserInsurancesStore = create<UserInsurancesStore>((set, get) => ({
  // Initial state
  userInsurances: [],
  isLoading: false,
  count: 0,

  // Actions
  setUserInsurances: (userInsurances) => set({ userInsurances }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async () => {
    set({ isLoading: true });
    try {
      const response = await UserInsurancesAPI.get();
      const { data, count } = response.data as { data?: IUserInsurances[]; count?: number };

      set({
        userInsurances: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching user insurances:', error);
      set({ isLoading: false, userInsurances: [], count: 0 });
      toast.error(extractErrorMessage(error, 'Erro ao buscar seguros do usuário'));
    }
  },

  buy: async (
    payload: Partial<IInsurance> & {
      protectionPercent: number;
      userIntegrationId?: string;
      contractsToBuy?: number;
      selectedInsuranceId?: string;
      analysisInfos: {
        totalGuarantees: number;
        settlementPriceUsd: number;
        mode: ModeEnum;
      }
    },
  ) => {
    set({ isLoading: true });
    try {
      await UserInsurancesAPI.buy(payload);
      await get().get();
      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error buying insurance:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao comprar seguro'));
      return false;
    }
  },

  sell: async (payload) => {
    set({ isLoading: true });
    try {
      await UserInsurancesAPI.sell(payload);
      await get().get();
      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error selling insurance:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao vender seguro'));
      return false;
    }
  },
}));
