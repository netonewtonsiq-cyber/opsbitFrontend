import OptionStrategiesTypesAPI from '@/api/OptionStrategiesTypes';
import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { create } from 'zustand';

interface OptionStrategiesTypesState {
  optionStrategiesTypes: IOptionStrategiesTypes[];
  isLoading: boolean;
  count: number;
}

interface OptionStrategiesTypesActions {
  setOptionStrategiesTypes: (optionStrategiesTypes: IOptionStrategiesTypes[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: (params?: Record<string, unknown>) => Promise<void>;
}

type OptionStrategiesTypesStore = OptionStrategiesTypesState & OptionStrategiesTypesActions;

export const useOptionStrategiesTypesStore = create<OptionStrategiesTypesStore>((set) => ({
  // Initial state
  optionStrategiesTypes: [],
  isLoading: false,
  count: 0,

  // Actions
  setOptionStrategiesTypes: (optionStrategiesTypes) => set({ optionStrategiesTypes }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async () => {
    set({ isLoading: true });
    try {
      const response = await OptionStrategiesTypesAPI.get();
      const { data, count } = response.data;

      set({
        optionStrategiesTypes: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching option strategies types:', error);
      set({
        isLoading: false,
        optionStrategiesTypes: [],
        count: 0,
      });
    }
  },
}));
