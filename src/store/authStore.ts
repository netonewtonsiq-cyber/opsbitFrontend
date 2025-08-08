import { setToken } from '@/api';
import AuthAPI from '@/api/Auth';
import { toast } from 'sonner';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isLoading: boolean;
  error: string | null;

  // Actions
  register: (data: { email: string; password: string; name: string }) => Promise<void>;
  login: (data: { email: string; password: string }) => Promise<void>;
  loginWithGoogle: (data: { token: string }) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoading: false,
      error: null,

      register: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const response = await AuthAPI.register(data);

          const user = response.data.user;

          localStorage.setItem('token', response.data.token);
          setToken(response.data.token);

          set({
            isLoading: false,
            error: null,
          });

          // Import and use store integration dynamically to avoid circular dependency
          import('./storeIntegration').then(({ storeIntegration }) => {
            storeIntegration.setUserProfileFromAuth(user);
          });
        } catch (error) {
          console.error('Registration error:', error);
          set({
            error: 'Erro ao criar conta. Tente novamente.',
            isLoading: false,
          });
          toast.error((error as any)?.message || 'Erro ao criar conta. Tente novamente.');
          throw error;
        }
      },

      login: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const response = await AuthAPI.login(data);

          if (response.status === 200) {
            const user = response.data.user;

            localStorage.setItem('token', response.data.token);
            setToken(response.data.token);

            set({
              isLoading: false,
              error: null,
            });

            // Import and use store integration dynamically to avoid circular dependency
            import('./storeIntegration').then(({ storeIntegration }) => {
              storeIntegration.setUserProfileFromAuth(user);
            });
          } else {
            throw new Error(response?.data?.message || 'Email ou senha incorretos.');
          }
        } catch (error) {
          toast.error((error as any)?.message || 'Email ou senha incorretos.');
          set({
            error: 'Email ou senha incorretos.',
            isLoading: false,
          });
          throw error;
        }
      },

      loginWithGoogle: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const response = await AuthAPI.loginWithGoogle(data);

          if (response.status === 200) {
            const user = response.data.user;

            localStorage.setItem('token', response.data.token);
            setToken(response.data.token);

            set({
              isLoading: false,
              error: null,
            });

            // Import and use store integration dynamically to avoid circular dependency
            import('./storeIntegration').then(({ storeIntegration }) => {
              storeIntegration.setUserProfileFromAuth(user);
            });

            if (!user?.phone) {
              window.location.href = '/completar-cadastro';
            } else {
              window.location.href = '/home';
            }
          } else {
            throw new Error(response?.data?.message || 'Email ou senha incorretos.');
          }
        } catch (error) {
          console.error('Login with Google error:', error);
        }
      },

      logout: () => {
        set({
          error: null,
          isLoading: false,
        });

        // Clear SWR cache
        import('../hooks/useUser').then(({ clearUserCache }) => {
          clearUserCache();
        });

        // Clear localStorage
        localStorage.removeItem('token');
        localStorage.clear();
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({}),
    },
  ),
);
