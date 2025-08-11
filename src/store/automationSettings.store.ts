import AutomationSettingsAPI from '@/api/AutomationSettings';
import { IAutomationSettings } from '@/types/AutomationSettings';
import { toast } from 'sonner';
import { create } from 'zustand';

interface AutomationSettingsState {
  automationSettings: IAutomationSettings | null;
  isLoading: boolean;
  error: string | null;
}

interface AutomationSettingsActions {
  setAutomationSettings: (settings: IAutomationSettings | null) => void;
  setLoading: (loading: boolean) => void;
  clearError: () => void;

  get: () => Promise<void>;
  updateMarginProtection: (_id: string, data: NonNullable<IAutomationSettings['marginProtection']>) => Promise<boolean>;
  updatePriceAlert: (_id: string, data: NonNullable<IAutomationSettings['priceAlert']>) => Promise<boolean>;
  updateTakeProfit: (_id: string, data: NonNullable<IAutomationSettings['takeProfit']>) => Promise<boolean>;
  updateStopGain: (_id: string, data: NonNullable<IAutomationSettings['stopGain']>) => Promise<boolean>;
  updateEntranceAutomation: (
    _id: string,
    data: NonNullable<IAutomationSettings['entranceAutomation']>,
  ) => Promise<boolean>;
  enableOrDisable: (_id: string, data: Partial<IAutomationSettings>) => Promise<boolean>;
}

type AutomationSettingsStore = AutomationSettingsState & AutomationSettingsActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const useAutomationSettingsStore = create<AutomationSettingsStore>((set, get) => ({
  automationSettings: null,
  isLoading: false,
  error: null,

  setAutomationSettings: (automationSettings) => set({ automationSettings }),
  setLoading: (isLoading) => set({ isLoading }),
  clearError: () => set({ error: null }),

  get: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await AutomationSettingsAPI.get();
      const data = response.data.data as IAutomationSettings;
      set({ automationSettings: data || null, isLoading: false });
    } catch (error: unknown) {
      console.error('Error fetching automation settings:', error);
      set({
        isLoading: false,
        automationSettings: null,
        error: 'Erro ao buscar configurações de automação',
      });
      toast.error(extractErrorMessage(error, 'Erro ao buscar configurações de automação'));
    }
  },

  updateMarginProtection: async (_id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AutomationSettingsAPI.updateMarginProtection({ _id, marginProtection: data });
      const newAutomationSettings = response.data.data as IAutomationSettings;
      if (newAutomationSettings) {
        set({ automationSettings: newAutomationSettings || null, isLoading: false });
      } else {
        await get().get();
      }
      set({ isLoading: false });
      toast.success('Proteção de margem atualizada');
      return true;
    } catch (error: unknown) {
      console.error('Error updating margin protection:', error);
      set({ isLoading: false, error: 'Erro ao atualizar proteção de margem' });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar proteção de margem'));
      return false;
    }
  },

  updatePriceAlert: async (_id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AutomationSettingsAPI.updatePriceAlert({ _id, priceAlert: data });
      const newAutomationSettings = response.data.data as IAutomationSettings;
      if (newAutomationSettings) {
        set({ automationSettings: newAutomationSettings || null, isLoading: false });
      } else {
        await get().get();
      }
      set({ isLoading: false });
      toast.success('Alerta de preço atualizado');
      return true;
    } catch (error: unknown) {
      console.error('Error updating price alert:', error);
      set({ isLoading: false, error: 'Erro ao atualizar alerta de preço' });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar alerta de preço'));
      return false;
    }
  },

  updateTakeProfit: async (_id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AutomationSettingsAPI.updateTakeProfit({ _id, takeProfit: data });
      const newAutomationSettings = response.data.data as IAutomationSettings;
      if (newAutomationSettings) {
        set({ automationSettings: newAutomationSettings || null, isLoading: false });
      } else {
        await get().get();
      }
      set({ isLoading: false });
      toast.success('TakeProfit atualizado');
      return true;
    } catch (error: unknown) {
      console.error('Error updating take profit:', error);
      set({ isLoading: false, error: 'Erro ao atualizar TakeProfit' });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar TakeProfit'));
      return false;
    }
  },

  updateStopGain: async (_id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AutomationSettingsAPI.updateStopGain({ _id, stopGain: data });
      const newAutomationSettings = response.data.data as IAutomationSettings;
      if (newAutomationSettings) {
        set({ automationSettings: newAutomationSettings || null, isLoading: false });
      } else {
        await get().get();
      }
      set({ isLoading: false });
      toast.success('StopGain atualizado');
      return true;
    } catch (error: unknown) {
      console.error('Error updating stop gain:', error);
      set({ isLoading: false, error: 'Erro ao atualizar StopGain' });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar StopGain'));
      return false;
    }
  },

  updateEntranceAutomation: async (_id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AutomationSettingsAPI.updateEntranceAutomation({ _id, entranceAutomation: data });
      const newAutomationSettings = response.data.data as IAutomationSettings;
      if (newAutomationSettings) {
        set({ automationSettings: newAutomationSettings || null, isLoading: false });
      } else {
        await get().get();
      }
      set({ isLoading: false });
      toast.success('Automação de entrada atualizada');
      return true;
    } catch (error: unknown) {
      console.error('Error updating entrance automation:', error);
      set({ isLoading: false, error: 'Erro ao atualizar automação de entrada' });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar automação de entrada'));
      return false;
    }
  },

  enableOrDisable: async (_id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AutomationSettingsAPI.enableOrDisable({ _id, ...data });
      const newAutomationSettings = response.data.data as IAutomationSettings;
      if (newAutomationSettings) {
        set({ automationSettings: newAutomationSettings || null, isLoading: false });
      } else {
        await get().get();
      }
      set({ isLoading: false });
      toast.success('Automação de entrada atualizada');
      return true;
    } catch (error: unknown) {
      console.error('Error updating entrance automation:', error);
      set({ isLoading: false, error: 'Erro ao atualizar automação de entrada' });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar automação de entrada'));
      return false;
    }
  },
}));
