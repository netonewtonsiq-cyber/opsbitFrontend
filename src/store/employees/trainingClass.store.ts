import TrainingClassAPI from '@/api/employees/TrainingClass';
import { ITrainingClass } from '@/types/TrainingClass';
import { toast } from 'sonner';
import { create } from 'zustand';

interface TrainingClassState {
  trainingClasses: ITrainingClass[];
  isLoading: boolean;
  count: number;
}

interface TrainingClassActions {
  setTrainingClasses: (trainingClasses: ITrainingClass[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  fetchTrainingClasses: (params?: Record<string, unknown>) => Promise<void>;
  createTrainingClass: (trainingClass: ITrainingClass) => Promise<void>;
  updateTrainingClass: (id: string, trainingClass: ITrainingClass) => Promise<void>;
  deleteTrainingClass: (id: string) => Promise<void>;
}

type TrainingClassStore = TrainingClassState & TrainingClassActions;

export const useTrainingClassStore = create<TrainingClassStore>((set, get) => ({
  // Initial state
  trainingClasses: [],
  isLoading: false,
  count: 0,

  // Actions
  setTrainingClasses: (trainingClasses) => set({ trainingClasses }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  fetchTrainingClasses: async (params = {}) => {
    set({ isLoading: true });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await TrainingClassAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        trainingClasses: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching training classes:', error);
      set({
        isLoading: false,
        trainingClasses: [],
        count: 0,
      });
    }
  },

  createTrainingClass: async (trainingClass) => {
    set({ isLoading: true });
    try {
      await TrainingClassAPI.create(trainingClass);

      // Refresh the list after creating
      await get().fetchTrainingClasses();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error creating training class:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar turma de treinamento';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  updateTrainingClass: async (id, trainingClass) => {
    set({ isLoading: true });
    try {
      await TrainingClassAPI.update(id, trainingClass);

      // Refresh the list after updating
      await get().fetchTrainingClasses();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error updating training class:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar turma de treinamento';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  deleteTrainingClass: async (id) => {
    set({ isLoading: true });
    try {
      await TrainingClassAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchTrainingClasses();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error deleting training class:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir turma de treinamento';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },
}));
