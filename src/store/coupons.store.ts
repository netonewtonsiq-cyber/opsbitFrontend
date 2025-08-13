import CouponsAPI from '@/api/Coupons';
import { toast } from 'sonner';
import { create } from 'zustand';
import { useUserStore } from './userStore';

interface CouponsState {
  couponCode: string | null;
  appliedCouponId: string | null;
  status: 'COUPON_APPLIED' | 'TRIAL_COUPON_APPLIED' | null;
  isLoading: boolean;
}

interface CouponsActions {
  setCouponCode: (code: string | null) => void;
  clear: () => void;
  check: (code: string) => Promise<boolean>;
}

type CouponsStore = CouponsState & CouponsActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const useCouponsStore = create<CouponsStore>((set) => ({
  // Initial state
  couponCode: null,
  appliedCouponId: null,
  status: null,
  isLoading: false,

  // Actions
  setCouponCode: (code) => set({ couponCode: code }),
  clear: () => set({ couponCode: null, appliedCouponId: null, status: null }),

  // API Actions
  check: async (code: string) => {
    const trimmed = (code || '').trim();
    if (!trimmed) {
      set({ couponCode: null, appliedCouponId: null, status: null });
      return false;
    }

    set({ isLoading: true });
    try {
      const response = await CouponsAPI.check({ coupon: trimmed });
      const payload = response?.data as
        | {
            message?: string;
            status?: 'COUPON_APPLIED' | 'TRIAL_COUPON_APPLIED' | string;
            data?: { couponId?: string };
          }
        | undefined;

      const status = payload?.status ?? null;

      if (status === 'COUPON_APPLIED') {
        set({
          couponCode: trimmed,
          appliedCouponId: payload?.data?.couponId ?? null,
          status: 'COUPON_APPLIED',
          isLoading: false,
        });
        return true;
      }

      if (status === 'TRIAL_COUPON_APPLIED') {
        set({
          couponCode: trimmed,
          appliedCouponId: null,
          status: 'TRIAL_COUPON_APPLIED',
          isLoading: false,
        });
        try {
          await useUserStore.getState().getMe();
        } catch {
          // ignore; user refresh failure shouldn't break coupon flow
        }
        return true;
      }

      set({ couponCode: null, appliedCouponId: null, status: null, isLoading: false });
      toast.error(payload?.message || 'Cupom inválido');
      return false;
    } catch (error: unknown) {
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao validar cupom'));
      return false;
    }
  },
}));
