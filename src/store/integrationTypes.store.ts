import IntegrationTypesAPI from '@/api/IntegrationTypes';
import { IIntegrationTypes } from '@/types/IntegrationTypes';
import { create } from 'zustand';

interface IntegrationTypesState {
  integrationTypes: IIntegrationTypes[];
  isLoading: boolean;
  count: number;
}

interface IntegrationTypesActions {
  setIntegrationTypes: (integrationTypes: IIntegrationTypes[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: (params?: Record<string, unknown>) => Promise<void>;
}

type IntegrationTypesStore = IntegrationTypesState & IntegrationTypesActions;

export const useIntegrationTypesStore = create<IntegrationTypesStore>((set) => ({
  // Initial state
  integrationTypes: [],
  isLoading: false,
  count: 0,

  // Actions
  setIntegrationTypes: (integrationTypes) => set({ integrationTypes }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async () => {
    set({ isLoading: true });
    try {
      const response = await IntegrationTypesAPI.get();
      const { data, count } = response.data;

      set({
        integrationTypes: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching integration types:', error);
      set({
        isLoading: false,
        integrationTypes: [],
        count: 0,
      });
    }
  },
}));
