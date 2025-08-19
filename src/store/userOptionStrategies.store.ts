import UserOptionStrategiesAPI from '@/api/UserOptionStrategies';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';
import { toast } from 'sonner';
import { create } from 'zustand';

interface UserOptionStrategiesState {
  userOptionStrategies: IUserOptionStrategies[];
  isLoading: boolean;
  count: number;
}

interface UserOptionStrategiesActions {
  setUserOptionStrategies: (userOptionStrategies: IUserOptionStrategies[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: (params?: Record<string, unknown>) => Promise<void>;
  create: (payload: IUserOptionStrategies) => Promise<boolean>;
  update: (payload: IUserOptionStrategies) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
}

type UserOptionStrategiesStore = UserOptionStrategiesState & UserOptionStrategiesActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const useUserOptionStrategiesStore = create<UserOptionStrategiesStore>((set, get) => ({
  // Initial state
  userOptionStrategies: [],
  isLoading: false,
  count: 0,

  // Actions
  setUserOptionStrategies: (userOptionStrategies) => set({ userOptionStrategies }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async () => {
    set({ isLoading: true });
    try {
      const response = await UserOptionStrategiesAPI.get();
      const { data, count } = response.data as { data?: IUserOptionStrategies[]; count?: number };

      set({
        userOptionStrategies: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching user option strategies:', error);
      set({ isLoading: false, userOptionStrategies: [], count: 0 });
      toast.error(extractErrorMessage(error, 'Erro ao buscar estratégias do usuário'));
    }
  },

  create: async (payload) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.create(payload);

      // Refresh after create
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error creating user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao criar estratégia'));
      return false;
    }
  },

  update: async (payload) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.update(payload._id as string, payload);

      // Refresh after update
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error updating user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar estratégia'));
      return false;
    }
  },

  remove: async (id) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.remove(id);

      // Refresh after delete
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error deleting user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao excluir estratégia'));
      return false;
    }
  },
}));
