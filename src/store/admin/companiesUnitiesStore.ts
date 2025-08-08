import CompaniesUnitiesAPI from '@/api/admin/CompaniesUnities';
import { ICompanyUnity } from '@/types/CompanyUnity';
import { toast } from 'sonner';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CompaniesUnitiesState {
  // Company Unities data
  companyUnities: ICompanyUnity[];
  count: number;
  selectedCompanyUnity: ICompanyUnity | null;
  isLoading: boolean;
  error: string | null;

  // CRUD Actions
  getCompanyUnities: (query?: object) => Promise<void>;
  createCompanyUnity: (companyUnity: ICompanyUnity) => Promise<void>;
  updateCompanyUnity: (id: string, updates: Partial<ICompanyUnity>) => Promise<void>;
  deleteCompanyUnity: (id: string) => Promise<void>;

  // Selection actions
  setSelectedCompanyUnity: (companyUnity: ICompanyUnity | null) => void;

  // Utility actions
  clearError: () => void;
  clearCompanyUnities: () => void;
}

export const useCompaniesUnitiesStore = create<CompaniesUnitiesState>()(
  persist(
    (set) => ({
      companyUnities: [],
      count: 0,
      selectedCompanyUnity: null,
      isLoading: false,
      error: null,

      getCompanyUnities: async (query = {}) => {
        set({ isLoading: true, error: null });

        try {
          const response = await CompaniesUnitiesAPI.get(query);
          const companyUnities = response.data.data || [];
          const count = response.data.count || 0;

          set({
            companyUnities,
            count,
            isLoading: false,
            error: null,
          });

          console.log('Company Unities fetched successfully:', companyUnities);
        } catch (error) {
          console.error('Fetch company unities error:', error);
          set({
            error: 'Erro ao buscar unidades de empresa. Tente novamente.',
            isLoading: false,
          });
          throw error;
        }
      },

      createCompanyUnity: async (companyUnity) => {
        set({ isLoading: true, error: null });

        try {
          const response = await CompaniesUnitiesAPI.create(companyUnity);
          const newCompanyUnity = response.data;

          set((state) => {
            const updatedCompanyUnities = [...state.companyUnities, newCompanyUnity];
            return {
              companyUnities: updatedCompanyUnities,
              count: updatedCompanyUnities.length,
              isLoading: false,
              error: null,
            };
          });

          console.log('Company Unity created successfully:', newCompanyUnity);
        } catch (error: any) {
          console.error('Create company unity error:', error);
          set({
            error: 'Erro ao criar unidade de empresa. Tente novamente.',
            isLoading: false,
          });
          toast.error(error?.message || 'Erro ao criar unidade de empresa. Tente novamente.');
          throw error;
        }
      },

      updateCompanyUnity: async (id, updates) => {
        set({ isLoading: true, error: null });

        try {
          const response = await CompaniesUnitiesAPI.update(id, updates as ICompanyUnity);
          const updatedCompanyUnity = response.data;

          set((state) => ({
            companyUnities: state.companyUnities.map((companyUnity) =>
              companyUnity._id === id ? { ...companyUnity, ...updatedCompanyUnity } : companyUnity,
            ),
            selectedCompanyUnity:
              state.selectedCompanyUnity?._id === id
                ? { ...state.selectedCompanyUnity, ...updatedCompanyUnity }
                : state.selectedCompanyUnity,
            isLoading: false,
            error: null,
          }));

          console.log('Company Unity updated successfully:', updatedCompanyUnity);
        } catch (error: any) {
          console.error('Update company unity error:', error);
          set({
            error: 'Erro ao atualizar unidade de empresa. Tente novamente.',
            isLoading: false,
          });
          toast.error(error?.message || 'Erro ao atualizar unidade de empresa. Tente novamente.');
          throw error;
        }
      },

      deleteCompanyUnity: async (id) => {
        set({ isLoading: true, error: null });

        try {
          await CompaniesUnitiesAPI.remove(id);

          set((state) => {
            const filteredCompanyUnities = state.companyUnities.filter((companyUnity) => companyUnity._id !== id);
            return {
              companyUnities: filteredCompanyUnities,
              count: filteredCompanyUnities.length,
              selectedCompanyUnity: state.selectedCompanyUnity?._id === id ? null : state.selectedCompanyUnity,
              isLoading: false,
              error: null,
            };
          });

          console.log('Company Unity deleted successfully:', id);
        } catch (error: any) {
          console.error('Delete company unity error:', error);
          set({
            error: 'Erro ao deletar unidade de empresa. Tente novamente.',
            isLoading: false,
          });
          toast.error(error?.message || 'Erro ao deletar unidade de empresa. Tente novamente.');
          throw error;
        }
      },

      setSelectedCompanyUnity: (companyUnity) => {
        set({ selectedCompanyUnity: companyUnity });
      },

      clearError: () => {
        set({ error: null });
      },

      clearCompanyUnities: () => {
        set({
          companyUnities: [],
          selectedCompanyUnity: null,
          error: null,
          isLoading: false,
        });
      },
    }),
    {
      name: 'company-unities-storage',
      partialize: (state) => ({
        companyUnities: state.companyUnities,
        selectedCompanyUnity: state.selectedCompanyUnity,
        count: state.count,
      }),
    },
  ),
);
