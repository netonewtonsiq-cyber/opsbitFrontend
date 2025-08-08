import FunctionsAPI from '@/api/employees/Functions';
import { IFunction } from '@/types/Function';
import { toast } from 'sonner';
import { create } from 'zustand';

interface FunctionsState {
  functions: IFunction[];
  isLoading: boolean;
  count: number;
}

interface FunctionsActions {
  setFunctions: (functions: IFunction[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  fetchFunctions: (params?: Record<string, unknown>) => Promise<void>;
  createFunction: (functionData: IFunction) => Promise<void>;
  updateFunction: (id: string, functionData: IFunction) => Promise<void>;
  deleteFunction: (id: string) => Promise<void>;
}

type FunctionsStore = FunctionsState & FunctionsActions;

export const useFunctionsStore = create<FunctionsStore>((set, get) => ({
  // Initial state
  functions: [],
  isLoading: false,
  count: 0,

  // Actions
  setFunctions: (functions) => set({ functions }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  fetchFunctions: async (params = {}) => {
    set({ isLoading: true });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await FunctionsAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        functions: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching functions:', error);
      set({
        isLoading: false,
        functions: [],
        count: 0,
      });
    }
  },

  createFunction: async (functionData) => {
    set({ isLoading: true });
    try {
      await FunctionsAPI.create(functionData);

      // Refresh the list after creating
      await get().fetchFunctions();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error creating function:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar função';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  updateFunction: async (id, functionData) => {
    set({ isLoading: true });
    try {
      await FunctionsAPI.update(id, functionData);

      // Refresh the list after updating
      await get().fetchFunctions();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error updating function:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar função';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  deleteFunction: async (id) => {
    set({ isLoading: true });
    try {
      await FunctionsAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchFunctions();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error deleting function:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir função';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },
}));
