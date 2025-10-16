import CouponsAPI from '@/api/Coupons';
import { toast } from 'sonner';
import { create } from 'zustand';
import { useUserStore } from './userStore';

interface CouponsState {
  couponCode: string | null;
  appliedCouponId: string | null;
  status: 'COUPON_APPLIED' | 'TRIAL_COUPON_APPLIED' | null;
  trialDays: number | null;
  showTrialWelcomeModal: boolean;
  isLoading: boolean;
  discountType: 'PERCENTAGE' | 'FIXED' | 'TRIAL' | null;
  discountValue: number | null;
  discountDescription: string | null;
}

interface CouponsActions {
  setCouponCode: (code: string | null) => void;
  clear: () => void;
  check: (code: string) => Promise<boolean>;
  closeTrialWelcomeModal: () => void;
}

type CouponsStore = CouponsState & CouponsActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

function calculateTrialDays(trialStartsAt: string, trialEndsAt: string): number {
  const startDate = new Date(trialStartsAt);
  const endDate = new Date(trialEndsAt);
  const diffTime = endDate.getTime() - startDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export const useCouponsStore = create<CouponsStore>((set) => ({
  // Initial state
  couponCode: null,
  appliedCouponId: null,
  status: null,
  trialDays: null,
  showTrialWelcomeModal: false,
  isLoading: false,
  discountType: null,
  discountValue: null,
  discountDescription: null,

  // Actions
  setCouponCode: (code) => set({ couponCode: code }),
  clear: () =>
    set({
      couponCode: null,
      appliedCouponId: null,
      status: null,
      trialDays: null,
      showTrialWelcomeModal: false,
      discountType: null,
      discountValue: null,
      discountDescription: null,
    }),
  closeTrialWelcomeModal: () => set({ showTrialWelcomeModal: false }),

  // API Actions
  check: async (code: string) => {
    const trimmed = (code || '').trim();
    if (!trimmed) {
      set({
        couponCode: null,
        appliedCouponId: null,
        status: null,
        trialDays: null,
        showTrialWelcomeModal: false,
        discountType: null,
        discountValue: null,
        discountDescription: null,
      });
      return false;
    }

    set({ isLoading: true });
    try {
      const response = await CouponsAPI.check({ coupon: trimmed });
      const payload = response?.data as
        | {
            message?: string;
            status?: 'COUPON_APPLIED' | 'TRIAL_COUPON_APPLIED' | string;
            data?: {
              couponId?: string;
              trialStartsAt?: string;
              trialEndsAt?: string;
              discountType?: 'PERCENTAGE' | 'FIXED' | 'TRIAL';
              discountValue?: number;
              discountDescription?: string;
            };
          }
        | undefined;

      const status = payload?.status ?? null;

      if (status === 'COUPON_APPLIED') {
        set({
          couponCode: trimmed,
          appliedCouponId: payload?.data?.couponId ?? null,
          status: 'COUPON_APPLIED',
          trialDays: null,
          showTrialWelcomeModal: false,
          discountType: payload?.data?.discountType ?? null,
          discountValue: payload?.data?.discountValue ?? null,
          discountDescription: payload?.data?.discountDescription ?? null,
          isLoading: false,
        });
        return true;
      }

      if (status === 'TRIAL_COUPON_APPLIED') {
        const trialDays =
          payload?.data?.trialStartsAt && payload?.data?.trialEndsAt
            ? calculateTrialDays(payload.data.trialStartsAt, payload.data.trialEndsAt)
            : null;

        set({
          couponCode: trimmed,
          appliedCouponId: null,
          status: 'TRIAL_COUPON_APPLIED',
          trialDays,
          showTrialWelcomeModal: true,
          discountType: payload?.data?.discountType ?? null,
          discountValue: payload?.data?.discountValue ?? null,
          discountDescription: payload?.data?.discountDescription ?? null,
          isLoading: false,
        });
        try {
          await useUserStore.getState().getMe();
        } catch {
          // ignore; user refresh failure shouldn't break coupon flow
        }
        return true;
      }

      set({
        couponCode: null,
        appliedCouponId: null,
        status: null,
        trialDays: null,
        showTrialWelcomeModal: false,
        discountType: null,
        discountValue: null,
        discountDescription: null,
        isLoading: false,
      });
      toast.error(payload?.message || 'Cupom inválido');
      return false;
    } catch (error: unknown) {
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao validar cupom'));
      return false;
    }
  },
}));
