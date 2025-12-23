'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store';
import { IInsurance } from '@/types/Insurances';
import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { IUserIntegrations, UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import { IUserOptionStrategies, IUserOptionStrategiesBalance } from '@/types/UserOptionStrategies';
import {
  AlertTriangleIcon,
  CalendarIcon,
  CoinsIcon,
  LinkIcon,
  RotateCcwIcon,
  SettingsIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from 'lucide-react';
import Image from 'next/image';

interface IBalanceWithInsurance extends IUserOptionStrategiesBalance {
  insurance?: IInsurance;
}


export type StrategyWithDetails = IUserOptionStrategies & {
  optionStrategyType?: IOptionStrategiesTypes;
  userIntegration?: IUserIntegrations;
  optionStrategyData?: object & {
    selectedPair: object & {
      shortOption: IInsurance;
      longOption: IInsurance;
    } & { cost: number };
    selectedOptions: {
      shortOption: string;
      shortOptionId: IInsurance;
      longOption: string;
      longOptionId: IInsurance;
    }
  };
  balance: IBalanceWithInsurance[];
};

interface StrategyCardProps {
  strategy: StrategyWithDetails;
  onClick?: () => void;
  minimumFractionDigits?: number;
}

export function StrategyCard({ strategy, onClick, minimumFractionDigits = 2 }: StrategyCardProps) {
  const { bitcoin } = useBitcoinStore();

  const [shortOption, longOption] = (strategy.balance && strategy.balance.length === 2) ? strategy.balance.sort((a, b) => {
    // const optionAExpiration = a.instrument_name.split('-')[1];
    // const optionBExpiration = b.instrument_name.split('-')[1];

    // return new Date(optionAExpiration).getTime() - new Date(optionBExpiration).getTime();

    return a.amount - b.amount;
  }) : [null, null];

  const source = strategy.userIntegration?.integrationId === '68a4851ed5d90156ef986794'
    ? UserIntegrationTypeEnum.deribit
    : UserIntegrationTypeEnum.bybit;
  
  const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
    ? (bitcoin?.btcUsd ?? 0)
    : 1;

  const currentValue = (!!strategy?.optionStrategyData?.selectedOptions?.longOptionId?.parsed && !!strategy?.optionStrategyData?.selectedOptions?.shortOptionId?.parsed && !!strategy.optionStrategyData.contractQuantity)
    ? (strategy.optionStrategyData.selectedOptions.longOptionId.parsed.bid_price - strategy.optionStrategyData.selectedOptions.shortOptionId.parsed.ask_price) * strategy.optionStrategyData.contractQuantity
    : null;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits,
    }).format(value);
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'ERROR':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'Ativa';
      case 'INACTIVE':
        return 'Inativa';
      case 'PENDING':
        return 'Pendente';
      case 'ERROR':
        return 'Erro';
      default:
        return 'Desconhecido';
    }
  };

  const getRollingModeText = (mode?: string) => {
    switch (mode) {
      case 'AUTOMATIC':
        return 'Automático';
      case 'MANUAL':
        return 'Manual';
      default:
        return 'Não definido';
    }
  };

  return (
    <Card
      className="hover:shadow-lg hover:scale-[1.02] transition-all duration-200 cursor-pointer border hover:border-primary/20 hover:bg-primary/5"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {strategy.optionStrategyType?.icon && (
              <Image
                width={10}
                height={10}
                src={strategy.optionStrategyType.icon}
                alt={strategy.optionStrategyType.name}
                className="w-8 h-8 object-contain"
              />
            )}
            <div>
              <CardTitle className="text-lg font-semibold">
                {strategy.optionStrategyType?.name || 'Estratégia'}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">{strategy.optionStrategyType?.shortDescription}</p>
            </div>
          </div>
          <Badge className={getStatusColor(strategy.status)}>{getStatusText(strategy.status)}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Informações básicas */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Criada em</p>
              <p className="text-sm font-medium">{strategy.createdAt ? formatDate(strategy.createdAt) : '—'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CoinsIcon className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Valor atual</p>
              <p className="text-sm font-medium">
                {typeof currentValue === 'number' ? formatCurrency(currentValue * btcPriceMultiplier) : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Configurações */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Tipo de Rolagem</p>
              <p className="text-sm font-medium">{getRollingModeText(strategy.optionStrategyData?.rolling?.mode)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Integração</p>
              <p className="text-sm font-medium">{strategy.userIntegration?.integrationData?.name || '—'}</p>
            </div>
          </div>
        </div>

        {/* Performance e Risco */}
        <div className="border-t pt-4">
          <p className="text-xs text-muted-foreground mb-3">Performance e Risco</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <CoinsIcon className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Custo Inicial</p>
                <p className="text-sm font-medium">
                  {strategy.initialCost ? formatCurrency(strategy.initialCost) : '—'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <AlertTriangleIcon className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Risco Máximo</p>
                <p className="text-sm font-medium">{strategy.riskMax ? formatCurrency(strategy.riskMax) : '—'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {(strategy.currentProfit ?? 0) >= 0 ? (
                <TrendingUpIcon className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDownIcon className="w-4 h-4 text-red-600" />
              )}
              <div>
                <p className="text-xs text-muted-foreground">Lucro Atual</p>
                <p
                  className={`text-sm font-medium ${
                    (strategy.currentProfit ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {strategy.currentProfit !== undefined
                    ? FormatPriceToUsdCurrencyString(strategy.currentProfit * btcPriceMultiplier)
                    : '—'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <AlertTriangleIcon className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Risco Atual</p>
                <p className="text-sm font-medium">
                  {FormatPriceToUsdCurrencyString(
                    ((strategy.riskMax ?? 0)/btcPriceMultiplier - (strategy.currentProfit ?? 0)) * btcPriceMultiplier,
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <RotateCcwIcon className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Rolagens</p>
                <p className="text-sm font-medium">
                  {strategy.currentRolls !== undefined && strategy.maxRolls !== undefined
                    ? `${strategy.currentRolls}/${strategy.maxRolls}`
                    : strategy.currentRolls !== undefined
                    ? `${strategy.currentRolls}`
                    : '—'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <RotateCcwIcon className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Max. Rolagens</p>
                <p className="text-sm font-medium">
                  {strategy.maxRolls !== undefined ? strategy.maxRolls.toString() : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Opções selecionadas */}
        <div className="border-t pt-4">
          <p className="text-xs text-muted-foreground mb-2">Opções Selecionadas</p>
          <div className="space-y-2">
            {strategy?.balance?.[0]?.instrument_name && (
              <div className="flex justify-between items-center bg-muted/50 rounded-lg p-2">
                <div>
                  <p className="text-xs text-muted-foreground">Short Option</p>
                  <p className="text-sm font-medium">{shortOption ? shortOption.instrument_name : '-'}</p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {shortOption ? shortOption.instrument_name?.split('-')[1] : '-'}
                </Badge>
              </div>
            )}

            {strategy?.balance?.[1]?.instrument_name && (
              <div className="flex justify-between items-center bg-muted/50 rounded-lg p-2">
                <div>
                  <p className="text-xs text-muted-foreground">Long Option</p>
                  <p className="text-sm font-medium">{longOption ? longOption.instrument_name : '-'}</p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {longOption ? longOption.instrument_name?.split('-')[1] : '-'}
                </Badge>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
