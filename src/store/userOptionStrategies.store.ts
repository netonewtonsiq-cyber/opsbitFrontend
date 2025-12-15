import UserOptionStrategiesAPI from '@/api/UserOptionStrategies';
import { IInsurance } from '@/types/Insurances';
import { IOptionOrders } from '@/types/OptionOrders';
import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import { IUserOptionStrategies, IUserOptionStrategiesBalance } from '@/types/UserOptionStrategies';
import { IUserOptionStrategiesTravaHorizontalData } from '@/types/UserOptionStrategies/strategies/TravaHorizontal';
import { toast } from 'sonner';
import { create } from 'zustand';

export interface IRollingEstimate {
  strategyId: string;
  totalPositions: number;
  activePositions: number;
  estimates: {
    comboProfit: number;
    legsProfit: number;
    recommendedProfit: number;
    useComboExecution: boolean;
  };
  positions: Array<{
    instrument_name: string;
    amount: number;
    marketProfit: number;
    comboProfit: number;
    apregoamentoProfit?: number;
    currentPrice: number;
    bidPrice: number;
    askPrice: number;
  }>;
  rollingConfiguration: {
    mode: string;
    frequency: string;
    valueUsd: number;
    sendMessage: boolean;
    minDaysBeforeExpiration: number;
    isPartial: boolean;
    apregoamento?: {
      enabled: boolean;
      targetProfit: number;
      maxWaitTime: number;
      fallbackToMarket: boolean;
    };
  };
  currentProfit: number;
  canRoll: boolean;
}

interface UserOptionStrategiesState {
  userOptionStrategies: IUserOptionStrategies[];
  isLoading: boolean;
  count: number;
  filter: {
    userIntegrationIds?: string[];
  }
}

interface BalanceWithInsurance extends IUserOptionStrategiesBalance {
  insurance: IInsurance;
}

export interface IUserOptionStrategyPopulated extends Omit<IUserOptionStrategies, 'optionStrategyTypeId' | 'balance'> {
    optionStrategyTypeId: IOptionStrategiesTypes;
    balance: BalanceWithInsurance[];
}

interface UserOptionStrategiesActions {
  setUserOptionStrategies: (userOptionStrategies: IUserOptionStrategies[]) => void;
  setLoading: (loading: boolean) => void;
  setCount: (count: number) => void;
  setFilter: (filter: UserOptionStrategiesState['filter']) => void;
  get: (params?: { integrationTypes?: string[] }) => Promise<void>;
  getById: (id: string) => Promise<{ strategy: IUserOptionStrategyPopulated; orders: IOptionOrders[], source: UserIntegrationTypeEnum } | null>;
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
  updateDifferentStrikeConfig: (
    strategyId: string,
    differentStrikeConfiguration: IUserOptionStrategies['differentStrikeConfiguration'],
  ) => Promise<boolean>;
  validateTravaHorizontalData: (data: IUserOptionStrategiesTravaHorizontalData) => {
    isValid: boolean;
    errors: string[];
  };
  roll: (id: string) => Promise<boolean>;
  getRollingEstimate: (id: string) => Promise<IRollingEstimate | null>;
  unmount: (id: string) => Promise<boolean>;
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
  filter: {
    userIntegrationIds: [],
  },

  // Actions
  setUserOptionStrategies: (userOptionStrategies) => set({ userOptionStrategies }),
  setLoading: (isLoading) => set({ isLoading }),
  setCount: (count) => set({ count }),
  setFilter: (filter) => set({ filter }),

  // API Actions
  get: async (params) => {
    set({ isLoading: true });
    try {
      let queryParams = '';

      if (!!params?.integrationTypes?.length) {
        queryParams = 'integrationTypes=' + params.integrationTypes.join(',');
      }

      queryParams = queryParams !== '' ? `?${queryParams}` : queryParams;

      const response = await UserOptionStrategiesAPI.get(queryParams);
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
      const strategy = response.data.userOptionStrategy as IUserOptionStrategyPopulated;
      const orders = response.data.orders as IOptionOrders[];
      const source = response.data.source as UserIntegrationTypeEnum;
      return { strategy, orders, source };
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

  roll: async (id) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.roll(id);

      setTimeout(async () => {
        await get().get();

        set({ isLoading: false });
        toast.success('Processo de rolagem iniciado com sucesso');
      }, 5000);

      return true;
    } catch (error: unknown) {
      console.error('Error rolling user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao rolar estratégia'));
      return false;
    }
  },

  getRollingEstimate: async (id) => {
    try {
      const response = await UserOptionStrategiesAPI.getRollingEstimate(id);

      // Handle different possible response structures
      let estimate: IRollingEstimate | null = null;

      if (response.data) {
        // Check if it's wrapped in a data property (new standard format)
        if (response.data.data) {
          estimate = response.data.data as IRollingEstimate;
        } else {
          // Direct data format (legacy or simple format)
          estimate = response.data as IRollingEstimate;
        }
      }

      return estimate;
    } catch (error: unknown) {
      console.error('Error getting rolling estimate:', error);
      return null;
    }
  },

  unmount: async (id) => {
    set({ isLoading: true });
    try {
      await UserOptionStrategiesAPI.unmount(id);

      // Refresh after unmount
      await get().get();

      set({ isLoading: false });
      toast.success('Estratégia desmontada com sucesso');
      return true;
    } catch (error: unknown) {
      console.error('Error unmounting user option strategy:', error);
      set({ isLoading: false });
      toast.error(extractErrorMessage(error, 'Erro ao desmontar estratégia'));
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
    // Fetch the complete strategy details from the API
    const strategyData = await get().getById(strategyId);
    if (!strategyData) {
      toast.error('Estratégia não encontrada');
      return false;
    }

    const existingStrategy = strategyData.strategy;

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
      optionStrategyTypeId: existingStrategy.optionStrategyTypeId._id,
      optionStrategyData: updatedData,
    };

    return await get().update(payload);
  },

  updateRollingConfig: async (strategyId, rollingConfig) => {
    try {
      if (!strategyId) {
        toast.error('Estratégia não encontrada');
        return false;
      }

      // Validate rolling config
      if (!rollingConfig) {
        toast.error('Configuração de rolling inválida');
        return false;
      }

      set({ isLoading: true });

      const response = await UserOptionStrategiesAPI.updateRollingConfig(strategyId, {
        ...rollingConfig,
        frequency: rollingConfig.frequency || 'WEEKLY',
      });

      return response.data.data;
    } catch (error: unknown) {
      console.error('Error updating rolling config:', error);
      toast.error(extractErrorMessage(error, 'Erro ao atualizar configuração de rolling'));
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  updateDifferentStrikeConfig: async (strategyId, differentStrikeConfiguration) => {
    try {
      if (!strategyId) {
        toast.error('Estratégia não encontrada');
        return false;
      }

      // Validate rolling config
      if (!differentStrikeConfiguration) {
        toast.error('Configuração de strike inválida');
        return false;
      }

      set({ isLoading: true });

      const response = await UserOptionStrategiesAPI.updateDifferentStrikeConfig(strategyId, differentStrikeConfiguration);

      return response.data.data;
    } catch (error: unknown) {
      console.error('Error updating different strike config:', error);
      toast.error(extractErrorMessage(error, 'Erro ao atualizar configuração de rolagem para strike diferente'));
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  validateTravaHorizontalData: (data) => {
    const errors: string[] = [];

    // Validate contract quantity
    if (data.contractQuantity !== undefined && (data.contractQuantity <= 0.01 || data.contractQuantity >= 10)) {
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
}));
