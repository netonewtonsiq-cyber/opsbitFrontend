'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { IInsurance } from '@/types/Insurances';
import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { IUserIntegrations } from '@/types/UserIntegrations';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';
import { CalendarIcon, CoinsIcon, LinkIcon, SettingsIcon } from 'lucide-react';
import Image from 'next/image';

export type StrategyWithDetails = IUserOptionStrategies & {
  optionStrategyType?: IOptionStrategiesTypes;
  userIntegration?: IUserIntegrations;
  optionStrategyData?: object & {
    selectedPair: object & {
      shortOption: IInsurance;
      longOption: IInsurance;
    } & { cost: number };
  };
};

interface StrategyCardProps {
  strategy: StrategyWithDetails;
  onClick?: () => void;
  minimumFractionDigits?: number;
}

export function StrategyCard({ strategy, onClick, minimumFractionDigits = 2 }: StrategyCardProps) {
  const { bitcoin } = useBitcoinStore();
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
    <Card className="hover:shadow-md transition-all duration-200 cursor-pointer" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {strategy.optionStrategyType?.icon && (
              <Image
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
              <p className="text-xs text-muted-foreground">Custo Total</p>
              <p className="text-sm font-medium">
                {strategy.optionStrategyData?.selectedPair?.cost
                  ? formatCurrency(Math.abs(strategy.optionStrategyData.selectedPair.cost * (bitcoin?.btcUsd ?? 0)))
                  : '—'}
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

        {/* Opções selecionadas */}
        {strategy.optionStrategyData?.selectedPair && (
          <div className="border-t pt-4">
            <p className="text-xs text-muted-foreground mb-2">Opções Selecionadas</p>
            <div className="space-y-2">
              <div className="flex justify-between items-center bg-muted/50 rounded-lg p-2">
                <div>
                  <p className="text-xs text-muted-foreground">Short Option</p>
                  <p className="text-sm font-medium">
                    {strategy.optionStrategyData.selectedPair.shortOption?.parsed?.instrument_name}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {strategy.optionStrategyData.selectedPair.shortOption?.parsed?.expiryDate}
                </Badge>
              </div>

              <div className="flex justify-between items-center bg-muted/50 rounded-lg p-2">
                <div>
                  <p className="text-xs text-muted-foreground">Long Option</p>
                  <p className="text-sm font-medium">
                    {strategy.optionStrategyData.selectedPair.longOption?.parsed?.instrument_name}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {strategy.optionStrategyData.selectedPair.longOption?.parsed?.expiryDate}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
