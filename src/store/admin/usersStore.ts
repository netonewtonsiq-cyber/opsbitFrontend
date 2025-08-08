import UsersAPI from '@/api/admin/Users';
import { IUser } from '@/types/User';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UsersState {
  // Users data
  users: IUser[];
  count: number;
  selectedUser: IUser | null;
  isLoading: boolean;
  error: string | null;

  // CRUD Actions
  getUsers: (query?: object) => Promise<void>;
  createUser: (user: IUser) => Promise<void>;
  updateUser: (id: string, updates: Partial<IUser>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  // Selection actions
  setSelectedUser: (user: IUser | null) => void;

  // Utility actions
  clearError: () => void;
  clearUsers: () => void;
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set) => ({
      users: [],
      count: 0,
      selectedUser: null,
      isLoading: false,
      error: null,

      getUsers: async (query = {}) => {
        set({ isLoading: true, error: null });

        try {
          const response = await UsersAPI.get(query);
          const users = response.data.data || [];
          const count = response.data.count || 0;

          set({
            users,
            count,
            isLoading: false,
            error: null,
          });

          console.log('Users fetched successfully:', users);
        } catch (error) {
          console.error('Fetch users error:', error);
          set({
            error: 'Erro ao buscar usuários. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      createUser: async (user) => {
        set({ isLoading: true, error: null });

        try {
          const response = await UsersAPI.create(user);
          const newUser = response.data;

          set((state) => {
            const updatedUsers = [...state.users, newUser];
            return {
              users: updatedUsers,
              count: updatedUsers.length,
              isLoading: false,
              error: null,
            };
          });

          console.log('User created successfully:', newUser);
        } catch (error) {
          console.error('Create user error:', error);
          set({
            error: 'Erro ao criar usuário. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      updateUser: async (id, updates) => {
        set({ isLoading: true, error: null });

        try {
          const response = await UsersAPI.update(id, updates as IUser);
          const updatedUser = response.data;

          set((state) => ({
            users: state.users.map((user) => (user._id === id ? { ...user, ...updatedUser } : user)),
            selectedUser:
              state.selectedUser?._id === id ? { ...state.selectedUser, ...updatedUser } : state.selectedUser,
            isLoading: false,
            error: null,
          }));

          console.log('User updated successfully:', updatedUser);
        } catch (error) {
          console.error('Update user error:', error);
          set({
            error: 'Erro ao atualizar usuário. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      deleteUser: async (id) => {
        set({ isLoading: true, error: null });

        try {
          await UsersAPI.remove(id);

          set((state) => {
            const filteredUsers = state.users.filter((user) => user._id !== id);
            return {
              users: filteredUsers,
              count: filteredUsers.length,
              selectedUser: state.selectedUser?._id === id ? null : state.selectedUser,
              isLoading: false,
              error: null,
            };
          });

          console.log('User deleted successfully:', id);
        } catch (error) {
          console.error('Delete user error:', error);
          set({
            error: 'Erro ao deletar usuário. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      setSelectedUser: (user) => {
        set({ selectedUser: user });
      },

      clearError: () => {
        set({ error: null });
      },

      clearUsers: () => {
        set({
          users: [],
          selectedUser: null,
          error: null,
          isLoading: false,
        });
      },
    }),
    {
      name: 'users-storage',
      partialize: (state) => ({
        users: state.users,
        selectedUser: state.selectedUser,
        count: state.count,
      }),
    },
  ),
);
