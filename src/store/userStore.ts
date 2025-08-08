import UserAPI from '@/api/User';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  password?: string;
  type?: string;
  avatar?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface UserState {
  // User data (now primarily from SWR cache, but kept for fallback)
  user: UserProfile | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setProfile: (user: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  getMe: () => Promise<void>;
  clearUser: () => void;
  clearError: () => void;

  // SWR integration helpers
  syncFromAPI: (user: UserProfile) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      error: null,

      setProfile: (user) => {
        set({ user, error: null });
      },

      updateProfile: async (updates) => {
        set({ isLoading: true, error: null });

        try {
          const currentProfile = get().user;
          if (!currentProfile) {
            throw new Error('No user to update');
          }

          // Use the UserAPI for actual updates
          await UserAPI.update({
            _id: currentProfile._id,
            ...updates,
          });

          const updatedProfile = {
            ...currentProfile,
            ...updates,
            updatedAt: new Date().toISOString(),
          };

          set({
            user: updatedProfile,
            isLoading: false,
            error: null,
          });

          console.log('Profile updated successfully:', updatedProfile);
        } catch (error) {
          console.error('Profile update error:', error);
          set({
            error: 'Erro ao atualizar perfil. Tente novamente.',
            isLoading: false,
          });
          throw error;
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

          console.log('User fetched successfully:', userProfile);
        } catch (error) {
          console.error('Fetch user error:', error);
          set({
            error: 'Erro ao buscar dados do usuário. Tente novamente.',
            isLoading: false,
          });
          throw error;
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
