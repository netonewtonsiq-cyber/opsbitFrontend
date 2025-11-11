import InsurancesAPI from '@/api/Insurances';
import { ModeEnum } from '@/app/seguros/components/SeguroTab/components/ConfigurationsForm';
import { IBestInsurancesGroup, IInsurance } from '@/types/Insurances';
import { toast } from 'sonner';
import { create } from 'zustand';

interface InsurancesState {
  insurances: IInsurance[];
  isLoading: boolean;
  count: number;
  bestInsurances?: IBestInsurancesGroup[];
  settlementPriceDetails: {
    settlementPriceUsd: number | null;
    medianPrice: number | null;
    totalAmount: number | null;
  };
}

interface InsurancesActions {
  setInsurances: (insurances: IInsurance[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: (params?: {
    search?: string;
    page?: number;
    limit?: number;
    source?: string;
    instrumentDate?: string;
    dateFrom?: string;
    dateTo?: string;
    dateField?: string;
    sortOrder?: 'asc' | 'desc';
    sortField?: string;
  }) => Promise<void>;
  getInstrumentDates: (params?: {
    instrument?: string;
    source?: string;
    instrumentDate?: string;
    dateFrom?: string;
    dateTo?: string;
    dateField?: string;
  }) => Promise<string[]>;
  getBestInsurances?: (params?: {
    protectionPercent?: number;
    totalGuarantees?: number;
    ordersCount?: number;
    priceIntervalUsd?: number;
    initialPriceUsd?: number;
    orderPrice?: number;
    mode?: ModeEnum;
    orders?: Array<{
      amountUsd: number;
      priceUsd: number;
    }>;
    userIntegrationId?: string;
  }) => Promise<IBestInsurancesGroup[]>;
}

type InsurancesStore = InsurancesState & InsurancesActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const useInsurancesStore = create<InsurancesStore>((set) => ({
  // Initial state
  insurances: [],
  isLoading: false,
  count: 0,
  bestInsurances: [],
  settlementPriceDetails: {
    settlementPriceUsd: null,
    medianPrice: null,
    totalAmount: null,
  },
  // Actions
  setInsurances: (insurances) => set({ insurances }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async (params) => {
    set({ isLoading: true });
    try {
      const response = await InsurancesAPI.get(params || {});
      const { data, count } = response.data as { data?: IInsurance[]; count?: number };

      set({
        insurances: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching insurances:', error);
      set({ isLoading: false, insurances: [], count: 0 });
      toast.error(extractErrorMessage(error, 'Erro ao buscar seguros'));
    }
  },

  getInstrumentDates: async (params) => {
    set({ isLoading: true });
    try {
      const response = await InsurancesAPI.instrumentDates(params || {});
      const dates = (response.data?.data as string[]) || [];
      set({ isLoading: false });
      return dates;
    } catch (error: unknown) {
      console.error('Error fetching instrument dates:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao buscar datas do instrumento'));
      return [];
    }
  },

  getBestInsurances: async (params) => {
    set({ isLoading: true });
    try {
      const response = await InsurancesAPI.getBestInsurances(params);
      const groups = (response?.data?.data as IBestInsurancesGroup[]) || [];
      set({
        bestInsurances: groups,
        isLoading: false,
        settlementPriceDetails: {
          settlementPriceUsd: response?.data?.settlementPriceUsd ?? 0,
          medianPrice: response?.data?.medianPrice ?? 0,
          totalAmount: response?.data?.totalAmount ?? 0,
        },
      });
      return groups;
    } catch (error: unknown) {
      console.error('Error fetching best insurances:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao buscar melhores seguros'));
      return [] as IBestInsurancesGroup[];
    }
  },
}));
