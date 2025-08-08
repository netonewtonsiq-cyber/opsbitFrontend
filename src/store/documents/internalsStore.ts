import internalDocumentsAPI from '@/api/documents/Internals';
import { IDocumentInternal, IInternalDocumentResume } from '@/types/DocumentInternal';
import { toast } from 'sonner';
import { create } from 'zustand';

interface InternalDocumentsState {
  internalDocuments: IDocumentInternal[];
  isLoading: boolean;
  error: string | null;
  count: number;
  resume: IInternalDocumentResume | null;
  isLoadingResume: boolean;
}

interface InternalDocumentsActions {
  setInternalDocuments: (internalDocuments: IDocumentInternal[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchInternalDocuments: (params?: Record<string, unknown>) => Promise<void>;
  createInternalDocument: (internalDocument: IDocumentInternal) => Promise<void>;
  createInternalDocumentWithFile: (formData: FormData) => Promise<void>;
  updateInternalDocument: (id: string, internalDocument: IDocumentInternal) => Promise<void>;
  updateInternalDocumentWithFile: (id: string, formData: FormData) => Promise<void>;
  deleteInternalDocument: (id: string) => Promise<void>;
  approveInternalDocument: (id: string, comment?: string) => Promise<void>;
  rejectInternalDocument: (id: string, comment?: string) => Promise<void>;
  newVersionInternalDocument: (id: string) => Promise<IDocumentInternal>;
  fetchResume: () => Promise<void>;
  clearError: () => void;
}

type InternalDocumentsStore = InternalDocumentsState & InternalDocumentsActions;

export const useInternalDocumentsStore = create<InternalDocumentsStore>((set, get) => ({
  // Initial state
  internalDocuments: [],
  isLoading: false,
  error: null,
  count: 0,
  resume: null,
  isLoadingResume: false,

  // Actions
  setInternalDocuments: (internalDocuments) => set({ internalDocuments }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  // API Actions
  fetchInternalDocuments: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await internalDocumentsAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        internalDocuments: data || [],
        count: count || 0,
        isLoading: false,
        error: null,
      });
    } catch (error: unknown) {
      console.error('Error fetching internal documents:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar documentos internos';
      set({
        isLoading: false,
        error: errorMessage,
        internalDocuments: [],
        count: 0,
      });
    }
  },

  createInternalDocument: async (internalDocument) => {
    set({ isLoading: true, error: null });
    try {
      await internalDocumentsAPI.create(internalDocument);

      // Refresh the list after creating
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating internal document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar documento interno';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  createInternalDocumentWithFile: async (formData: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await internalDocumentsAPI.createWithFile(formData);

      // Refresh the list after creating
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error creating internal document with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar documento interno';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateInternalDocument: async (id, internalDocument) => {
    set({ isLoading: true, error: null });
    try {
      await internalDocumentsAPI.update(id, internalDocument);

      // Refresh the list after updating
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error updating internal document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar documento interno';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateInternalDocumentWithFile: async (id: string, formData: FormData) => {
    set({ isLoading: true, error: null });
    try {
      await internalDocumentsAPI.updateWithFile(id, formData);

      // Refresh the list after updating
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error updating internal document with file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar documento interno';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  deleteInternalDocument: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await internalDocumentsAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error deleting internal document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir documento interno';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  approveInternalDocument: async (id: string, comment?: string) => {
    set({ isLoading: true, error: null });
    try {
      await internalDocumentsAPI.approve(id, { comment });

      // Refresh the list after approving
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error approving internal document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao aprovar documento interno';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  rejectInternalDocument: async (id: string, comment?: string) => {
    set({ isLoading: true, error: null });
    try {
      await internalDocumentsAPI.reject(id, { comment });

      // Refresh the list after rejecting
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
    } catch (error: unknown) {
      console.error('Error rejecting internal document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao rejeitar documento interno';
      set({
        isLoading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  newVersionInternalDocument: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await internalDocumentsAPI.newVersion(id);

      // Refresh the list after creating
      await get().fetchInternalDocuments();

      set({ isLoading: false, error: null });
      return response.data; // Return the new document data
    } catch (error: unknown) {
      console.error('Error creating new version of internal document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar nova versão de documento interno';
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
      const response = await internalDocumentsAPI.resume();
      const resume = response.data;
      set({ resume, isLoadingResume: false, error: null });
    } catch (error: unknown) {
      console.error('Error fetching resume:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar resumo de documentos internos';
      set({ isLoadingResume: false, error: errorMessage });
    }
  },
}));
