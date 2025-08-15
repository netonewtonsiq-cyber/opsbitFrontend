import UserIntegrationsAPI from '@/api/UserIntegrations';
import { IUserIntegrations } from '@/types/UserIntegrations';
import { toast } from 'sonner';
import { create } from 'zustand';

interface UserIntegrationsState {
  userIntegrations: IUserIntegrations[];
  isLoading: boolean;
  count: number;
}

interface UserIntegrationsActions {
  setUserIntegrations: (userIntegrations: IUserIntegrations[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: (params?: Record<string, unknown>) => Promise<void>;
  create: (userIntegration: IUserIntegrations) => Promise<boolean>;
  update: (userIntegration: IUserIntegrations) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
}

type UserIntegrationsStore = UserIntegrationsState & UserIntegrationsActions;

export const useUserIntegrationsStore = create<UserIntegrationsStore>((set, get) => ({
  // Helpers
  // Extract a human-friendly message from unknown error shapes
  // Prefer server-provided message when available

  // Initial state
  userIntegrations: [],
  isLoading: false,
  count: 0,

  // Actions
  setUserIntegrations: (userIntegrations) => set({ userIntegrations }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async () => {
    set({ isLoading: true });
    try {
      const response = await UserIntegrationsAPI.get();
      const { data, count } = response.data;

      set({
        userIntegrations: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching user integrations:', error);
      set({
        isLoading: false,
        userIntegrations: [],
        count: 0,
      });
      const message =
        typeof error === 'object' &&
        error !== null &&
        'data' in error &&
        (error as { data?: { message?: string } }).data?.message
          ? (error as { data?: { message?: string } }).data!.message!
          : 'Erro ao buscar integrações';
      toast.error(message);
    }
  },

  create: async (userIntegration) => {
    set({ isLoading: true });
    try {
      await UserIntegrationsAPI.create(userIntegration);

      // Refresh the list after creating
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error creating user integration:', error);
      set({
        isLoading: false,
      });
      toast.error((error as { message?: string })?.message || 'Erro ao criar integração');
      return false;
    }
  },

  update: async (userIntegration: IUserIntegrations) => {
    set({ isLoading: true });
    try {
      await UserIntegrationsAPI.update(userIntegration._id as string, userIntegration);

      // Refresh the list after updating
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error updating user integration:', error);
      set({
        isLoading: false,
      });
      toast.error((error as { message?: string })?.message || 'Erro ao atualizar integração');
      return false;
    }
  },

  remove: async (id) => {
    set({ isLoading: true });
    try {
      await UserIntegrationsAPI.remove(id);

      // Refresh the list after deleting
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error deleting user integration:', error);
      set({
        isLoading: false,
      });
      toast.error((error as { message?: string })?.message || 'Erro ao excluir integração');
      return false;
    }
  },
}));
