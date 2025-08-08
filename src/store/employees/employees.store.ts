import EmployeesAPI from '@/api/employees/Employees';
import { IEmployee } from '@/types/Employee';
import { toast } from 'sonner';
import { create } from 'zustand';

interface EmployeesState {
  employees: IEmployee[];
  isLoading: boolean;
  count: number;
}

interface EmployeesActions {
  setEmployees: (employees: IEmployee[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  fetchEmployees: (params?: Record<string, unknown>) => Promise<void>;
  createEmployee: (employee: IEmployee) => Promise<void>;
  updateEmployee: (id: string, employee: IEmployee) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
}

type EmployeesStore = EmployeesState & EmployeesActions;

export const useEmployeesStore = create<EmployeesStore>((set, get) => ({
  // Initial state
  employees: [],
  isLoading: false,
  count: 0,

  // Actions
  setEmployees: (employees) => set({ employees }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  fetchEmployees: async (params = {}) => {
    set({ isLoading: true });
    try {
      const queryParams = {
        limit: 25,
        ...params,
      };

      const response = await EmployeesAPI.get(queryParams);
      const { data, count } = response.data;

      set({
        employees: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching employees:', error);
      set({
        isLoading: false,
        employees: [],
        count: 0,
      });
    }
  },

  createEmployee: async (employee) => {
    set({ isLoading: true });
    try {
      await EmployeesAPI.create(employee);

      // Refresh the list after creating
      await get().fetchEmployees();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error creating employee:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao criar colaborador';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  updateEmployee: async (id, employee) => {
    set({ isLoading: true });
    try {
      await EmployeesAPI.update(id, employee);

      // Refresh the list after updating
      await get().fetchEmployees();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error updating employee:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar colaborador';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },

  deleteEmployee: async (id) => {
    set({ isLoading: true });
    try {
      await EmployeesAPI.remove(id);

      // Refresh the list after deleting
      await get().fetchEmployees();

      set({ isLoading: false });
    } catch (error: unknown) {
      console.error('Error deleting employee:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir colaborador';
      set({
        isLoading: false,
      });
      toast.error(errorMessage);
    }
  },
}));
