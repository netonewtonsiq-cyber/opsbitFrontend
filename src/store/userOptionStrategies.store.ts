import UserOptionStrategiesAPI from '@/api/UserOptionStrategies';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';
import { IUserOptionStrategiesTravaHorizontalData } from '@/types/UserOptionStrategies/strategies/TravaHorizontal';
import { toast } from 'sonner';
import { create } from 'zustand';

interface UserOptionStrategiesState {
  userOptionStrategies: IUserOptionStrategies[];
  isLoading: boolean;
  count: number;
}

interface UserOptionStrategiesActions {
  setUserOptionStrategies: (userOptionStrategies: IUserOptionStrategies[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  get: (params?: Record<string, unknown>) => Promise<void>;
  getById: (id: string) => Promise<IUserOptionStrategies | null>;
  create: (payload: IUserOptionStrategies) => Promise<boolean>;
  update: (payload: IUserOptionStrategies) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  getOptionsByStrategyType: (payload: {
    optionStrategyTypeId: string;
    source?: string;
    userIntegrationId?: string;
    optionStrategyData: object;
  }) => Promise<object[] | null>;

  // Trava Horizontal specific methods
  createTravaHorizontal: ({
    userIntegrationId,
    optionStrategyTypeId,
    strategyData,
  }: {
    userIntegrationId: string;
    optionStrategyTypeId: string;
    strategyData: IUserOptionStrategiesTravaHorizontalData;
  }) => Promise<boolean>;
  updateTravaHorizontalData: (
    strategyId: string,
    strategyData: Partial<IUserOptionStrategiesTravaHorizontalData>,
  ) => Promise<boolean>;
  updateRollingConfig: (
    strategyId: string,
    rollingConfig: IUserOptionStrategiesTravaHorizontalData['rolling'],
  ) => Promise<boolean>;
  validateTravaHorizontalData: (data: IUserOptionStrategiesTravaHorizontalData) => {
    isValid: boolean;
    errors: string[];
  };
  getTravaHorizontalById: (strategyId: string) => IUserOptionStrategies | undefined;
}

type UserOptionStrategiesStore = UserOptionStrategiesState & UserOptionStrategiesActions;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const withMessage = error as { message?: string; data?: { message?: string } };
    return withMessage?.data?.message || withMessage?.message || fallback;
  }
  return fallback;
}

export const useUserOptionStrategiesStore = create<UserOptionStrategiesStore>((set, get) => ({
  // Initial state
  userOptionStrategies: [],
  isLoading: false,
  count: 0,

  // Actions
  setUserOptionStrategies: (userOptionStrategies) => set({ userOptionStrategies }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),

  // API Actions
  get: async () => {
    set({ isLoading: true });
    try {
      const response = await UserOptionStrategiesAPI.get();
      const { data, count } = response.data as { data?: IUserOptionStrategies[]; count?: number };

      set({
        userOptionStrategies: data || [],
        count: count || 0,
        isLoading: false,
      });
    } catch (error: unknown) {
      console.error('Error fetching user option strategies:', error);
      set({ isLoading: false, userOptionStrategies: [], count: 0 });
      toast.error(extractErrorMessage(error, 'Erro ao buscar estratégias do usuário'));
    }
  },

  getById: async (id) => {
    try {
      const response = await UserOptionStrategiesAPI.getById(id);
      const strategy = response.data as IUserOptionStrategies;
      return strategy;
    } catch (error: unknown) {
      console.error('Error fetching user option strategy by ID:', error);
      toast.error(extractErrorMessage(error, 'Erro ao buscar estratégia'));
      return null;
    }
  },

  create: async (payload) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.create(payload);

      // Refresh after create
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error creating user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao criar estratégia'));
      return false;
    }
  },

  update: async (payload) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.update(payload._id as string, payload);

      // Refresh after update
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error updating user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao atualizar estratégia'));
      return false;
    }
  },

  remove: async (id) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.remove(id);

      // Refresh after delete
      await get().get();

      set({ isLoading: false });
      return true;
    } catch (error: unknown) {
      console.error('Error deleting user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao excluir estratégia'));
      return false;
    }
  },

  getOptionsByStrategyType: async (payload) => {
    set({ isLoading: true });
    try {
      const response = await UserOptionStrategiesAPI.getOptionsByStrategyType(payload);
      const options = response?.data?.data || [];

      set({ isLoading: false });
      return options;
    } catch (error: unknown) {
      console.error('Error fetching options by strategy type:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao buscar opções por tipo de estratégia'));
      return null;
    }
  },

  // Trava Horizontal specific methods
  createTravaHorizontal: async ({ userIntegrationId, optionStrategyTypeId, strategyData }) => {
    const validation = get().validateTravaHorizontalData(strategyData);
    if (!validation.isValid) {
      toast.error(`Dados inválidos: ${validation.errors.join(', ')}`);
      return false;
    }

    const payload: IUserOptionStrategies = {
      userIntegrationId: userIntegrationId || undefined,
      optionStrategyTypeId,
      optionStrategyData: strategyData,
      status: 'PENDING',
      isEnabled: true,
      isActive: false,
    };

    return await get().create(payload);
  },

  updateTravaHorizontalData: async (strategyId, travaData) => {
    const existingStrategy = get().getTravaHorizontalById(strategyId);
    if (!existingStrategy) {
      toast.error('Estratégia não encontrada');
      return false;
    }

    const updatedData = {
      ...existingStrategy.optionStrategyData,
      ...travaData,
    } as IUserOptionStrategiesTravaHorizontalData;

    const validation = get().validateTravaHorizontalData(updatedData);
    if (!validation.isValid) {
      toast.error(`Dados inválidos: ${validation.errors.join(', ')}`);
      return false;
    }

    const payload: IUserOptionStrategies = {
      ...existingStrategy,
      optionStrategyData: updatedData,
    };

    return await get().update(payload);
  },

  updateRollingConfig: async (strategyId, rollingConfig) => {
    const existingStrategy = get().getTravaHorizontalById(strategyId);
    if (!existingStrategy || !existingStrategy.optionStrategyData) {
      toast.error('Estratégia não encontrada');
      return false;
    }

    const updatedData: IUserOptionStrategiesTravaHorizontalData = {
      ...existingStrategy.optionStrategyData,
      rolling: rollingConfig,
    };

    const validation = get().validateTravaHorizontalData(updatedData);
    if (!validation.isValid) {
      toast.error(`Configuração de rolling inválida: ${validation.errors.join(', ')}`);
      return false;
    }

    const payload: IUserOptionStrategies = {
      ...existingStrategy,
      optionStrategyData: updatedData,
    };

    return await get().update(payload);
  },

  validateTravaHorizontalData: (data) => {
    const errors: string[] = [];

    // Validate contract quantity
    if (data.contractQuantity !== undefined && (data.contractQuantity <= 0 || data.contractQuantity >= 100)) {
      errors.push('Quantidade de contratos deve ser maior que 0 e menor que 100');
    }

    // Validate max structural risk
    if (data.maxStructuralRiskUsd !== undefined && data.maxStructuralRiskUsd < 0) {
      errors.push('Risco estrutural máximo não pode ser negativo');
    }

    // Validate option type
    if (data.optionType && !['PUT', 'CALL'].includes(data.optionType)) {
      errors.push('Tipo de opção deve ser PUT ou CALL');
    }

    // Validate max strike sold put
    if (data.maxStrikeSoldPut !== undefined && data.maxStrikeSoldPut < 0) {
      errors.push('Strike máximo da put vendida não pode ser negativo');
    }

    // Validate min weeks between expirations
    if (data.minWeeksBetweenExpirations !== undefined && data.minWeeksBetweenExpirations < 0) {
      errors.push('Quantidade mínima de semanas entre vencimentos não pode ser negativa');
    }

    // Validate rolling configuration
    if (data.rolling) {
      if (!['AUTOMATIC', 'MANUAL'].includes(data?.rolling.mode || '')) {
        errors.push('Modo de rolling deve ser AUTOMATIC ou MANUAL');
      }

      if (!['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY'].includes(data?.rolling.frequency || '')) {
        errors.push('Frequência de rolling deve ser DAILY, WEEKLY, BIWEEKLY ou MONTHLY');
      }

      if (data?.rolling.valueUsd && data?.rolling.valueUsd < 0) {
        errors.push('Valor USD do rolling não pode ser negativo');
      }

      if (data?.rolling.minDaysBeforeExpiration && data?.rolling.minDaysBeforeExpiration < 0) {
        errors.push('Dias mínimos antes do vencimento não pode ser negativo');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  getTravaHorizontalById: (strategyId) => {
    return get().userOptionStrategies.find((strategy) => strategy._id === strategyId);
  },
}));
