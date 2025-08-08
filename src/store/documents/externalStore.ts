import externalDocumentsAPI from '@/api/documents/Externals';
import { IDocumentExternal, IDocumentExternalResume } from '@/types/DocumentExternal';
import { toast } from 'sonner';
import { create } from 'zustand';

interface ExternalDocumentsState {
  externalDocuments: IDocumentExternal[];
  isLoading: boolean;
  error: string | null;
  count: number;
  page: number;
  search: string;
  sortField: string;
  sortDirection: 'asc' | 'desc';
  resume: IDocumentExternalResume | null;
  isLoadingResume: boolean;
}

interface ExternalDocumentsActions {
  setExternalDocuments: (externalDocuments: IDocumentExternal[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCount: (count: number) => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setSort: (field: string, direction: 'asc' | 'desc') => void;
  fetchExternalDocuments: (params?: Record<string, unknown>) => Promise<void>;
  createExternalDocument: (externalDocument: IDocumentExternal) => Promise<void>;
  createExternalDocumentWithFile: (formData: FormData) => Promise<void>;
  updateExternalDocument: (id: string, externalDocument: IDocumentExternal) => Promise<void>;
  updateExternalDocumentWithFile: (id: string, formData: FormData) => Promise<void>;
  deleteExternalDocument: (id: string) => Promise<void>;
  fetchResume: () => Promise<void>;
  clearError: () => void;
}

type ExternalDocumentsStore = ExternalDocumentsState & ExternalDocumentsActions;

export const useExternalDocumentsStore = create<ExternalDocumentsStore>((set, get) => ({
  // Initial state
  externalDocuments: [],
  isLoading: false,
  error: null,
  count: 0,
  page: 1,
  search: '',
  sortField: 'createdAt',
  sortDirection: 'desc',
  resume: null,
  isLoadingResume: false,

  // Actions
  setExternalDocuments: (externalDocuments) => set({ externalDocuments }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setCount: (count) => set({ count }),
  setPage: (page) => set({ page }),
  setSearch: (search) => set({ search, page: 1 }), // Reset page when searching
  setSort: (sortField, sortDirection) => set({ sortField, sortDirection }),
  clearError: () => set({ error: null }),

  // API Actions
  fetchExternalDocuments: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const { page, search, sortField, sortDirection } = get();
      const queryParams = {
        page,
        limit: 25,
        search,
        sortField,
        sortDirection,
        ...params,
      };

      const response = await externalDocumentsAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        externalDocuments: data || [],
        count: count || 0,
        isLoading: false,
        error: null,
      });
    } catch (error: unknown) {
      console.error('Error fetching external documents:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar documentos externos';
      set({
        isLoading: false,
        error: errorMessage,
        externalDocuments: [],
        count: 0,
      });
    }
  },

  createExternalDocument: async (externalDocument) => {
    set({ isLoading: true, error: null });
    try {
      await externalDocumentsAPI.create(externalDocument);

      // Refresh the list after creating
      await get().fetchExternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating external document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar documento externo';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  createExternalDocumentWithFile: async (formData: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await externalDocumentsAPI.createWithFile(formData);

      // Refresh the list after creating
      await get().fetchExternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating external document with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar documento externo';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateExternalDocument: async (id, externalDocument) => {
    set({ isLoading: true, error: null });
    try {
      await externalDocumentsAPI.update(id, externalDocument);

      // Refresh the list after updating
      await get().fetchExternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error updating external document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar documento externo';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateExternalDocumentWithFile: async (id: string, formData: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await externalDocumentsAPI.updateWithFile(id, formData);

      // Refresh the list after updating
      await get().fetchExternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error updating external document with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar documento externo';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  deleteExternalDocument: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await externalDocumentsAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchExternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error deleting external document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir documento externo';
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
      const response = await externalDocumentsAPI.resume();
      const resume = response.data;
      set({ resume, isLoadingResume: false, error: null });
    } catch (error: unknown) {
      console.error('Error fetching resume:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar resumo de documentos externos';
      set({ isLoadingResume: false, error: errorMessage });
    }
  },
}));
