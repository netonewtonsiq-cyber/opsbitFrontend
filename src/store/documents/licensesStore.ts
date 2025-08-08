import licensesAPI from '@/api/documents/Licenses';
import { IDocumentLicense, LicenseResume } from '@/types/DocumentLicense';
import { toast } from 'sonner';
import { create } from 'zustand';

interface LicensesState {
  licenses: IDocumentLicense[];
  isLoading: boolean;
  error: string | null;
  count: number;
  resume: LicenseResume | null;
  isLoadingResume: boolean;
}

interface LicensesActions {
  setLicenses: (licenses: IDocumentLicense[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCount: (count: number) => void;
  fetchLicenses: (params?: Record<string, unknown>) => Promise<void>;
  createLicense: (license: IDocumentLicense) => Promise<void>;
  createLicenseWithFile: (formData: FormData) => Promise<void>;
  updateLicense: (id: string, license: IDocumentLicense) => Promise<void>;
  updateLicenseWithFile: (id: string, formData: FormData) => Promise<void>;
  deleteLicense: (id: string) => Promise<void>;
  fetchResume: () => Promise<void>;
  clearError: () => void;
}

type LicensesStore = LicensesState & LicensesActions;

export const useLicensesStore = create<LicensesStore>((set, get) => ({
  // Initial state
  licenses: [],
  isLoading: false,
  error: null,
  count: 0,
  resume: null,
  isLoadingResume: false,

  // Actions
  setLicenses: (licenses) => set({ licenses }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setCount: (count) => set({ count }),
  clearError: () => set({ error: null }),

  // API Actions
  fetchLicenses: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await licensesAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        licenses: data || [],
        count: count || 0,
        isLoading: false,
        error: null,
      });
    } catch (error: unknown) {
      console.error('Error fetching licenses:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar licenças';
      set({
        isLoading: false,
        error: errorMessage,
        licenses: [],
        count: 0,
      });
    }
  },

  createLicense: async (license) => {
    set({ isLoading: true, error: null });
    try {
      await licensesAPI.create(license);

      // Refresh the list after creating
      await get().fetchLicenses();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating license:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar licença';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  createLicenseWithFile: async (formData: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await licensesAPI.createWithFile(formData);

      // Refresh the list after creating
      await get().fetchLicenses();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating license with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar licença';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateLicense: async (id, license) => {
    set({ isLoading: true, error: null });
    try {
      await licensesAPI.update(id, license);

      // Refresh the list after updating
      await get().fetchLicenses();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error updating license:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar licença';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateLicenseWithFile: async (id: string, formData: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await licensesAPI.updateWithFile(id, formData);

      // Refresh the list after updating
      await get().fetchLicenses();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error updating license with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar licença';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  deleteLicense: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await licensesAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchLicenses();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error deleting license:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir licença';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  fetchResume: async () => {
    set({ isLoadingResume: true, error: null });
    try {
      const response = await licensesAPI.resume();
      const resume = response.data;
      set({ resume, isLoadingResume: false, error: null });
    } catch (error: unknown) {
      console.error('Error fetching resume:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar resumo de licenças';
      set({ isLoadingResume: false, error: errorMessage });
    }
  },
}));
