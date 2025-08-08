import CompaniesAPI from '@/api/admin/Companies';
import { ICompany } from '@/types/Company';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CompaniesState {
  // Companies data
  companies: ICompany[];
  count: number;
  selectedCompany: ICompany | null;
  isLoading: boolean;
  error: string | null;

  // CRUD Actions
  getCompanies: (query?: object) => Promise<void>;
  createCompany: (company: ICompany) => Promise<void>;
  updateCompany: (id: string, updates: Partial<ICompany>) => Promise<void>;
  deleteCompany: (id: string) => Promise<void>;

  // Selection actions
  setSelectedCompany: (company: ICompany | null) => void;

  // Utility actions
  clearError: () => void;
  clearCompanies: () => void;
}

export const useCompaniesStore = create<CompaniesState>()(
  persist(
    (set) => ({
      companies: [],
      count: 0,
      selectedCompany: null,
      isLoading: false,
      error: null,

      getCompanies: async (query = {}) => {
        set({ isLoading: true, error: null });

        try {
          const response = await CompaniesAPI.get(query);
          const companies = response.data.data || [];
          const count = response.data.count || 0;

          set({
            companies,
            count,
            isLoading: false,
            error: null,
          });

          console.log('Companies fetched successfully:', companies);
        } catch (error) {
          console.error('Fetch companies error:', error);
          set({
            error: 'Erro ao buscar empresas. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      createCompany: async (company) => {
        set({ isLoading: true, error: null });

        try {
          const response = await CompaniesAPI.create(company);
          const newCompany = response.data;

          set((state) => {
            const updatedCompanies = [...state.companies, newCompany];
            return {
              companies: updatedCompanies,
              count: updatedCompanies.length,
              isLoading: false,
              error: null,
            };
          });

          console.log('Company created successfully:', newCompany);
        } catch (error) {
          console.error('Create company error:', error);
          set({
            error: 'Erro ao criar empresa. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      updateCompany: async (id, updates) => {
        set({ isLoading: true, error: null });

        try {
          const response = await CompaniesAPI.update(id, updates as ICompany);
          const updatedCompany = response.data;

          set((state) => ({
            companies: state.companies.map((company) =>
              company._id === id ? { ...company, ...updatedCompany } : company,
            ),
            selectedCompany:
              state.selectedCompany?._id === id
                ? { ...state.selectedCompany, ...updatedCompany }
                : state.selectedCompany,
            isLoading: false,
            error: null,
          }));

          console.log('Company updated successfully:', updatedCompany);
        } catch (error) {
          console.error('Update company error:', error);
          set({
            error: 'Erro ao atualizar empresa. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      deleteCompany: async (id) => {
        set({ isLoading: true, error: null });

        try {
          await CompaniesAPI.remove(id);

          set((state) => {
            const filteredCompanies = state.companies.filter((company) => company._id !== id);
            return {
              companies: filteredCompanies,
              count: filteredCompanies.length,
              selectedCompany: state.selectedCompany?._id === id ? null : state.selectedCompany,
              isLoading: false,
              error: null,
            };
          });

          console.log('Company deleted successfully:', id);
        } catch (error) {
          console.error('Delete company error:', error);
          set({
            error: 'Erro ao deletar empresa. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      setSelectedCompany: (company) => {
        set({ selectedCompany: company });
      },

      clearError: () => {
        set({ error: null });
      },

      clearCompanies: () => {
        set({
          companies: [],
          selectedCompany: null,
          error: null,
          isLoading: false,
        });
      },
    }),
    {
      name: 'companies-storage',
      partialize: (state) => ({
        companies: state.companies,
        selectedCompany: state.selectedCompany,
        count: state.count,
      }),
    },
  ),
);
