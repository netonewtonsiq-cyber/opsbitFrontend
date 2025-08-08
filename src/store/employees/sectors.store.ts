import SectorsAPI from '@/api/employees/Sectors';
import { ISector } from '@/types/Sector';
import { toast } from 'sonner';
import { create } from 'zustand';

interface SectorsState {
  sectors: ISector[];
  isLoading: boolean;
  count: number;
}

interface SectorsActions {
  setSectors: (sectors: ISector[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  fetchSectors: (params?: Record<string, unknown>) => Promise<void>;
  createSector: (sector: ISector) => Promise<void>;
  updateSector: (id: string, sector: ISector) => Promise<void>;
  deleteSector: (id: string) => Promise<void>;
}

type SectorsStore = SectorsState & SectorsActions;

export const useSectorsStore = create<SectorsStore>((set, get) => ({
  // Initial state
  sectors: [],
  isLoading: false,
  count: 0,

  // Actions
  setSectors: (sectors) => set({ sectors }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  fetchSectors: async (params = {}) => {
    set({ isLoading: true });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await SectorsAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        sectors: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching sectors:', error);
      set({
        isLoading: false,
        sectors: [],
        count: 0,
      });
    }
  },

  createSector: async (sector) => {
    set({ isLoading: true });
    try {
      await SectorsAPI.create(sector);

      // Refresh the list after creating
      await get().fetchSectors();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error creating sector:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar setor';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  updateSector: async (id, sector) => {
    set({ isLoading: true });
    try {
      await SectorsAPI.update(id, sector);

      // Refresh the list after updating
      await get().fetchSectors();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error updating sector:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar setor';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  deleteSector: async (id) => {
    set({ isLoading: true });
    try {
      await SectorsAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchSectors();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error deleting sector:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir setor';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },
}));
