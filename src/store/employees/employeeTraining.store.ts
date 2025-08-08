import EmployeeDocumentsAPI from '@/api/employees/EmployeeDocuments';
import { IEmployeeDocument } from '@/types/EmployeeDocument';
import { toast } from 'sonner';
import { create } from 'zustand';

interface EmployeeDocumentsState {
  employeeDocuments: IEmployeeDocument[];
  isLoading: boolean;
  count: number;
}

interface EmployeeDocumentsActions {
  setEmployeeDocuments: (employeeDocuments: IEmployeeDocument[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  fetchEmployeeDocuments: (params?: Record<string, unknown>) => Promise<void>;
  createEmployeeDocument: (employeeDocument: IEmployeeDocument) => Promise<void>;
  updateEmployeeDocument: (id: string, employeeDocument: IEmployeeDocument) => Promise<void>;
  deleteEmployeeDocument: (id: string) => Promise<void>;
}

type EmployeeDocumentsStore = EmployeeDocumentsState & EmployeeDocumentsActions;

export const useEmployeeDocumentsStore = create<EmployeeDocumentsStore>((set, get) => ({
  // Initial state
  employeeDocuments: [],
  isLoading: false,
  count: 0,

  // Actions
  setEmployeeDocuments: (employeeDocuments) => set({ employeeDocuments }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  fetchEmployeeDocuments: async (params = {}) => {
    set({ isLoading: true });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await EmployeeDocumentsAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        employeeDocuments: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching employee documents:', error);
      set({
        isLoading: false,
        employeeDocuments: [],
        count: 0,
      });
    }
  },

  createEmployeeDocument: async (employeeDocument) => {
    set({ isLoading: true });
    try {
      await EmployeeDocumentsAPI.create(employeeDocument);

      // Refresh the list after creating
      await get().fetchEmployeeDocuments();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error creating employee document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar documento do colaborador';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  updateEmployeeDocument: async (id, employeeDocument) => {
    set({ isLoading: true });
    try {
      await EmployeeDocumentsAPI.update(id, employeeDocument);

      // Refresh the list after updating
      await get().fetchEmployeeDocuments();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error updating employee document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar documento do colaborador';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  deleteEmployeeDocument: async (id) => {
    set({ isLoading: true });
    try {
      await EmployeeDocumentsAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchEmployeeDocuments();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error deleting employee document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir documento do colaborador';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },
}));
