import PlansAPI from '@/api/Plans';
import { IPlans } from '@/types/Plans';
import { toast } from 'sonner';
import { create } from 'zustand';

interface PlansState {
  plans: IPlans[];
  isLoading: boolean;
  count: number;
}

interface PlansActions {
  setPlans: (plans: IPlans[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: () => Promise<void>;
}

type PlansStore = PlansState & PlansActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const usePlansStore = create<PlansStore>((set) => ({
  // Initial state
  plans: [],
  isLoading: false,
  count: 0,

  // Actions
  setPlans: (plans) => set({ plans }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async () => {
    set({ isLoading: true });
    try {
      const response = await PlansAPI.get();
      const { data, count } = response.data as { data?: IPlans[]; count?: number };

      set({
        plans: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching plans:', error);
      set({ isLoading: false, plans: [], count: 0 });
      toast.error(extractErrorMessage(error, 'Erro ao buscar planos'));
    }
  },
}));
