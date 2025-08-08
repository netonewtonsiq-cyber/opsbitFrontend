import RegisterAPI from '@/api/documents/Registers';
import { IDocumentRegister, IRegisterResume } from '@/types/DocumentRegister';
import { toast } from 'sonner';
import { create } from 'zustand';

interface RegistersState {
  registers: IDocumentRegister[];
  isLoading: boolean;
  error: string | null;
  count: number;
  resume: IRegisterResume | null;
}

interface RegistersActions {
  setRegisters: (registers: IDocumentRegister[]) => void;
  setError: (error: string | null) => void;
  setCount: (count: number) => void;

  getRegisters: (params?: Record<string, unknown>) => Promise<void>;
  createRegister: (register: IDocumentRegister) => Promise<void>;
  createRegisterWithFile: (formData: FormData) => Promise<void>;
  updateRegister: (id: string, register: IDocumentRegister) => Promise<void>;
  updateRegisterWithFile: (id: string, formData: FormData) => Promise<void>;
  deleteRegister: (id: string) => Promise<void>;
  archiveRegister: (id: string) => Promise<void>;
  getResume: () => Promise<void>;
  clearError: () => void;
}

type RegistersStore = RegistersState & RegistersActions;

export const useRegistersStore = create<RegistersStore>((set, get) => ({
  // Initial state
  registers: [],
  isLoading: false,
  error: null,
  count: 0,
  resume: null,

  // Actions
  setRegisters: (registers) => set({ registers }),
  setError: (error) => set({ error }),
  setCount: (count) => set({ count }),
  clearError: () => set({ error: null }),

  // API Actions
  getRegisters: async (params = {}) => {
    set({ error: null });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await RegisterAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        registers: data || [],
        count: count || 0,
        error: null,
      });
    } catch (error: unknown) {
      console.error('Error fetching registers:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar registros';
      set({
        error: errorMessage,
        registers: [],
        count: 0,
      });
    }
  },

  createRegister: async (register) => {
    set({ isLoading: true, error: null });
    try {
      await RegisterAPI.create(register);

      // Refresh the list after creating
      await get().getRegisters();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating register:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar registro';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  createRegisterWithFile: async (formData: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await RegisterAPI.createWithFile(formData);

      // Refresh the list after creating
      await get().getRegisters();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating register with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar registro';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateRegister: async (id, register) => {
    set({ isLoading: true, error: null });
    try {
      await RegisterAPI.update(id, register);

      // Refresh the list after updating
      await get().getRegisters();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error updating register:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar registro';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateRegisterWithFile: async (id: string, formData: FormData) => {
    set({ error: null });
    try {
      await RegisterAPI.updateWithFile(id, formData);

      // Refresh the list after updating
      await get().getRegisters();

      set({ error: null });
    } catch (error: unknown) {
      console.error('Error updating register with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar registro';
      set({
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  deleteRegister: async (id) => {
    set({ error: null });
    try {
      await RegisterAPI.remove(id);

      // Refresh the list after deleting
      await get().getRegisters();

      set({ error: null });
    } catch (error: unknown) {
      console.error('Error deleting register:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir registro';
      set({
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  archiveRegister: async (id) => {
    set({ error: null });
    try {
      // Find the current register to preserve its data
      const currentRegister = get().registers.find((r) => r._id === id);
      if (!currentRegister) {
        throw new Error('Registro não encontrado');
      }

      // Update the register with isArchived: true
      await RegisterAPI.update(id, {
        ...currentRegister,
        isArchived: true,
      });

      // Refresh the list after archiving
      await get().getRegisters();

      set({ error: null });
    } catch (error: unknown) {
      console.error('Error archiving register:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao arquivar registro';
      set({
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  getResume: async () => {
    set({ error: null });
    try {
      const response = await RegisterAPI.resume();
      const resume = response.data;
      set({ resume, error: null });
    } catch (error: unknown) {
      console.error('Error fetching resume:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar resumo de registros';
      set({ error: errorMessage });
    }
  },
}));
