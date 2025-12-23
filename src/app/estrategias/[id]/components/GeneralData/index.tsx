'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InstrumentPrice } from '@/hooks/useInstrumentSubscriptions';
import { FormatBTCToUsdCurrencyString, FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { IUserOptionStrategyPopulated } from '@/store/userOptionStrategies.store';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import {
  ActivityIcon,
  AlertTriangleIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  RotateCcwIcon,
  ShieldIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  XCircleIcon,
} from 'lucide-react';

interface GeneralDataProps {
  strategy: IUserOptionStrategyPopulated;
  instrumentPrices?: Map<string, InstrumentPrice>;
  btcPriceMultiplier: number;
  btcPriceDivisor: number;
  source?: UserIntegrationTypeEnum;
}

export default function GeneralData({ strategy, instrumentPrices, btcPriceDivisor, btcPriceMultiplier, source }: GeneralDataProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200 dark:border-green-700">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Ativa
          </Badge>
        );
      case 'INACTIVE':
        return (
          <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 border-gray-200 dark:border-gray-700">
            <ClockIcon className="w-3 h-3 mr-1" />
            Inativa {`${strategy.inactivationReason === 'No corresponding positions found' ? `- Estratégia inativada por não possuir as posições correspondentes na corretora` : ''}`}
          </Badge>
        );
      case 'CANCELLED':
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-200 dark:border-red-700">
            <XCircleIcon className="w-3 h-3 mr-1" />
            Cancelada
          </Badge>
        );
      case 'EXPIRED':
        return (
          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-200 dark:border-orange-700">
            <AlertTriangleIcon className="w-3 h-3 mr-1" />
            Expirada
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 border-gray-200 dark:border-gray-700">
            {status}
          </Badge>
        );
    }
  };

  const getWarningBadge = () => {
    if (strategy.isRollingInOrphanLegCondition) {
      return (
        <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-200 dark:border-red-700">
          <AlertTriangleIcon className="w-3 h-3 mr-1" />
          A rolagem foi parcialmente concluída e uma opção ficou sem par. Acione o suporte!
        </Badge>
      );
    } else if (strategy.isRolling) {
      return (
        <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-200 dark:border-orange-700">
          <AlertTriangleIcon className="w-3 h-3 mr-1" />
          A rolagem está em processamento
        </Badge>
      );
    }
    
    // else if (strategy.automaticModeDisabledReason) {
    //   return (
    //     <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-200 dark:border-orange-700">
    //       <AlertTriangleIcon className="w-3 h-3 mr-1" />
    //       {strategy.automaticModeDisabledReason === 'Different strike configuration invalid - not active' && 'A configuração para strike diferente está inativa'}
    //       {strategy.automaticModeDisabledReason === 'Different strike configuration invalid - expiration invalid' && 'A configuração para strike diferente não é válida pois o vencimento é menor que o vencimento atual'}
    //       {strategy.automaticModeDisabledReason === 'Different strike configuration invalid - instrument not found' && 'A configuração para strike diferente não é válida pois não há linha correspondente na corretora'}
    //     </Badge>
    //   );
    // }
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">Informações Gerais</CardTitle>
            <CardDescription className="text-sm text-muted-foreground mt-1 mb-3">
              Dados básicos da estratégia
            </CardDescription>
            {getWarningBadge()}
          </div>
          {getStatusBadge(strategy?.status ?? '')}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="group relative overflow-hidden rounded-xl p-4 border transition-all duration-300 hover:shadow-lg hover:scale-[1.02]">
            <div className="flex items-center gap-4">
              <div
                className={`p-3 rounded-xl shadow-lg ${
                  (strategy.currentProfit ?? 0) >= 0 ? 'bg-green-500 to-green-600' : 'bg-red-500 to-red-600'
                }`}
              >
                {(strategy.currentProfit ?? 0) >= 0 ? (
                  <TrendingUpIcon className="w-5 h-5 text-white" />
                ) : (
                  <TrendingDownIcon className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wide">Lucro/Prejuízo Atual</p>
                <p
                  className={`text-lg font-bold mt-1 ${
                    (strategy.currentProfit ?? 0) >= 0 ? 'text-green-700' : 'text-red-700'
                  }`}
                >
                  {strategy.currentProfit !== undefined
                    ? FormatBTCToUsdCurrencyString(strategy.currentProfit, btcPriceMultiplier)
                    : '—'}
                </p>
              </div>
            </div>
            <div
              className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                (strategy.currentProfit ?? 0) >= 0 ? 'bg-green-500/5 to-transparent' : 'bg-red-500/5 to-transparent'
              }`}
            />
          </div>

          <div className="group relative overflow-hidden rounded-xl p-4 border hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg">
                <ShieldIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wide">Risco Estrutural Real</p>
                <p className="text-lg font-bold mt-1">{FormatPriceToUsdCurrencyString(strategy.riskMax)}</p>
              </div>
            </div>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          <div className="group relative overflow-hidden rounded-xl p-4 border hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-lg">
                <AlertTriangleIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wide">Risco Atual</p>
                <p className="text-lg font-bold mt-1">
                  {FormatPriceToUsdCurrencyString(
                    (strategy.riskMax ?? 0) - (strategy.currentProfit ?? 0) * btcPriceMultiplier,
                  )}
                </p>
              </div>
            </div>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          <div className="group relative overflow-hidden rounded-xl p-4 border hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg">
                <RotateCcwIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wide">Rolagens</p>
                <p className="text-lg font-bold mt-1">
                  {strategy.currentRolls !== undefined && strategy.maxRolls !== undefined
                    ? `${strategy.currentRolls}/${strategy.maxRolls}`
                    : strategy.currentRolls !== undefined
                    ? `${strategy.currentRolls}`
                    : '—'}
                </p>
              </div>
            </div>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          <div className="group relative overflow-hidden rounded-xl p-4 border hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg">
                <CalendarIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wide">Última Rolagem</p>
                <p className="text-lg font-bold mt-1">
                  {strategy?.lastRollDate ? new Date(strategy?.lastRollDate).toLocaleDateString('pt-BR') : 'Nunca'}
                </p>
              </div>
            </div>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </div>

        {strategy.balance && strategy.balance.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg">
                <ActivityIcon className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold">Posições Ativas</h3>
            </div>
            <div className="grid gap-3">
              {strategy.balance.map((position, index) => {
                const realTimePrice = instrumentPrices?.get(position.instrument_name);
                const hasRealTimeData = !!realTimePrice;

                return (
                  <div
                    key={index}
                    className="group relative overflow-hidden rounded-xl p-4 border hover:shadow-lg transition-all duration-300 hover:scale-[1.01]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-xl shadow-lg ${
                            position.amount > 0
                              ? 'bg-green-500 to-green-600'
                              : position.amount < 0
                              ? 'bg-red-500 to-red-600'
                              : 'bg-gray-500 to-gray-600'
                          }`}
                        >
                          {position.amount > 0 ? (
                            <TrendingUpIcon className="w-4 h-4 text-white" />
                          ) : position.amount < 0 ? (
                            <TrendingDownIcon className="w-4 h-4 text-white" />
                          ) : (
                            <ActivityIcon className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-100 text-sm">{position.instrument_name}</p>
                            {hasRealTimeData && (
                              <div
                                className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
                                title="Preço em tempo real"
                              />
                            )}
                          </div>
                          <p
                            className={`text-xs uppercase tracking-wide ${
                              position.amount > 0
                                ? 'text-green-600 dark:text-green-400'
                                : position.amount < 0
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-gray-600 dark:text-gray-400'
                            }`}
                          >
                            {position.amount > 0
                              ? 'Posição Comprada'
                              : position.amount < 0
                              ? 'Posição Vendida'
                              : 'Posição Zerada'}
                          </p>
                          {hasRealTimeData && (
                            <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              <div className="flex items-center gap-2">
                                <span>
                                  Preço:{' '}
                                  {(realTimePrice?.marketPrice || realTimePrice?.currentPrice)
                                    ? (realTimePrice?.marketPrice || realTimePrice?.currentPrice || 0).toFixed(4)
                                    : '—'
                                  }{' '}{source === UserIntegrationTypeEnum.bybit ? 'USD' : 'BTC'}
                                </span>
                                {realTimePrice?.priceChanged && (
                                  <span
                                    className={`text-xs ${
                                      realTimePrice.changeDirection === 'up'
                                        ? 'text-green-500'
                                        : realTimePrice.changeDirection === 'down'
                                        ? 'text-red-500'
                                        : 'text-gray-500'
                                    }`}
                                  >
                                    {realTimePrice.changeDirection === 'up'
                                      ? '↗'
                                      : realTimePrice.changeDirection === 'down'
                                      ? '↘'
                                      : '→'}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-lg font-bold ${
                            position.amount > 0
                              ? 'text-green-700 dark:text-green-300'
                              : position.amount < 0
                              ? 'text-red-700 dark:text-red-300'
                              : 'text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          Posição: {position.amount > 0 ? '+' : ''}
                          {position.amount.toFixed(2)}
                        </p>
                        <div className="space-y-1">
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            {hasRealTimeData ? 'Valor Atual da Trava' : 'Valor da Posição'}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                            {(() => {
                              // Calculate current spread cost: Bid of long put - Ask of short put
                              if (hasRealTimeData && realTimePrice) {
                                const bidPrice = realTimePrice?.parsed?.bid_price || realTimePrice?.bidPrice || 0;
                                const askPrice = realTimePrice?.parsed?.ask_price || realTimePrice?.askPrice || 0;

                                if (position.amount > 0) {
                                  // Long position: use bid price (what we can sell for)
                                  const currentValue = position.amount * bidPrice;
                                  return FormatBTCToUsdCurrencyString(Math.abs(currentValue), btcPriceMultiplier);
                                } else if (position.amount < 0) {
                                  // Short position: use ask price (what we need to buy back for)
                                  const currentValue = Math.abs(position.amount) * askPrice;
                                  return FormatBTCToUsdCurrencyString(currentValue, btcPriceMultiplier);
                                }
                              }

                              // Fallback to original calculation if no real-time data
                              return FormatBTCToUsdCurrencyString(Math.abs(position.amount), btcPriceMultiplier);
                            })()}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                            {(() => {
                              // Calculate current spread cost: Bid of long put - Ask of short put
                              if (hasRealTimeData && realTimePrice) {
                                const bidPrice = realTimePrice?.parsed?.bid_price || realTimePrice?.bidPrice || 0;
                                const askPrice = realTimePrice?.parsed?.ask_price || realTimePrice?.askPrice || 0;

                                if (position.amount > 0) {
                                  // Long position: use bid price (what we can sell for)
                                  const currentValue = (position.amount * bidPrice) / btcPriceDivisor;
                                  return `${currentValue.toFixed(4)} BTC`;
                                } else if (position.amount < 0) {
                                  // Short position: use ask price (what we need to buy back for)
                                  const currentValue = (Math.abs(position.amount) * askPrice) / btcPriceDivisor;
                                  return `${currentValue.toFixed(4)} BTC`;
                                }
                              }

                              // Fallback to original calculation if no real-time data
                              return `${(Math.abs(position.amount) / btcPriceDivisor).toFixed(4)} BTC`;
                            })()}
                          </p>
                        </div>
                        {hasRealTimeData && (
                          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <span>
                                Bid: {realTimePrice?.parsed?.bid_price || realTimePrice?.bidPrice?.toFixed(4) || '—'}
                              </span>
                              <span>•</span>
                              <span>
                                Ask: {realTimePrice?.parsed?.ask_price || realTimePrice?.askPrice?.toFixed(4) || '—'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                        position.amount > 0
                          ? 'bg-gradient-to-r from-green-500/5 to-transparent'
                          : position.amount < 0
                          ? 'bg-gradient-to-r from-red-500/5 to-transparent'
                          : 'bg-gradient-to-r from-gray-500/5 to-transparent'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="relative">
              <div className="p-4 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <ActivityIcon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-gray-200/20 to-transparent rounded-full animate-pulse" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Nenhuma Posição Encontrada</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Esta estratégia ainda não possui posições ativas.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
