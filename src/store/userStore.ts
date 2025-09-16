import UserAPI from '@/api/User';
import { IUser } from '@/types/User';
import { toast } from 'sonner';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
interface UserState {
  // User data (now primarily from SWR cache, but kept for fallback)
  user: IUser | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: IUser) => void;
  updateUser: (updates: Partial<IUser>) => Promise<boolean>;
  getMe: () => Promise<void>;
  deleteAccount: () => Promise<boolean>;
  firstAccess: () => Promise<boolean>;
  clearUser: () => void;
  clearError: () => void;

  // SWR integration helpers
  syncFromAPI: (user: IUser) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      error: null,

      setUser: (user) => {
        set({ user, error: null });
      },

      updateUser: async (updates) => {
        set({ isLoading: true, error: null });

        try {
          const currentUser = get().user;
          if (!currentUser) {
            throw new Error('No user to update');
          }

          // Use the UserAPI for actual updates
          await UserAPI.update({
            _id: currentUser._id as string,
            ...updates,
          });

          const updatedUser = {
            ...currentUser,
            ...updates,
            updatedAt: new Date(),
          };

          set({
            user: updatedUser,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (error) {
          set({
            error: 'Erro ao atualizar perfil. Tente novamente.',
            isLoading: false,
          });
          toast.error(
            (error as { data?: { message?: string } })?.data?.message || 'Erro ao atualizar perfil. Tente novamente.',
          );
          return false;
        }
      },

      getMe: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await UserAPI.get();
          const userProfile = response.data;

          set({
            user: userProfile,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          window.localStorage.clear();
          window.location.href = '/login';
          console.error('Fetch user error:', error);
          set({
            error: 'Erro ao buscar dados do usuário. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      deleteAccount: async () => {
        set({ isLoading: true, error: null });
        try {
          await UserAPI.deleteAccount();
          set({ isLoading: false });
          return true;
        } catch (error) {
          set({ isLoading: false });
          toast.error(
            (error as { data?: { message?: string } })?.data?.message || 'Erro ao deletar conta. Tente novamente.',
          );
          return false;
        }
      },

      firstAccess: async () => {
        set({ isLoading: true, error: null });
        try {
          await UserAPI.firstAccess();
          set({ isLoading: false });
          return true;
        } catch (error) {
          set({ isLoading: false });
          toast.error(
            (error as { data?: { message?: string } })?.data?.message ||
              'Erro ao realizar primeiro acesso. Tente novamente.',
          );
          return false;
        }
      },

      clearUser: () => {
        set({
          user: null,
          error: null,
          isLoading: false,
        });
      },

      clearError: () => {
        set({ error: null });
      },

      // Helper to sync data from SWR API calls
      syncFromAPI: (user) => {
        set({
          user,
          error: null,
        });
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        user: state.user,
      }),
    },
  ),
);
