'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormatBTCToUsdCurrencyString, FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';
import {
  ActivityIcon,
  AlertTriangleIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  DollarSignIcon,
  RotateCcwIcon,
  ShieldIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  XCircleIcon,
} from 'lucide-react';

export default function GeneralData({ strategy }: { strategy: IUserOptionStrategies }) {
  const { bitcoin } = useBitcoinStore();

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
            Inativa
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

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">Informações Gerais</CardTitle>
            <CardDescription className="text-sm text-muted-foreground mt-1">
              Dados básicos da estratégia
            </CardDescription>
          </div>
          {getStatusBadge(strategy?.status ?? '')}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="group relative overflow-hidden rounded-xl p-4 border hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <DollarSignIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wide">Custo Inicial</p>
                <p className="text-lg font-bold mt-1">
                  {strategy.initialCost !== undefined ? FormatPriceToUsdCurrencyString(strategy.initialCost) : '—'}
                </p>
              </div>
            </div>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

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
                    ? FormatBTCToUsdCurrencyString(strategy.currentProfit, bitcoin?.btcUsd)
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
                <p className="text-xs font-medium uppercase tracking-wide">Risco Máximo</p>
                <p className="text-lg font-bold mt-1">
                  {strategy.riskMax !== undefined ? FormatPriceToUsdCurrencyString(strategy.riskMax) : '—'}
                </p>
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
                  {strategy.currentRisk !== undefined ? FormatPriceToUsdCurrencyString(strategy.currentRisk) : '—'}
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
                  {strategy.lastRollDate ? new Date(strategy.lastRollDate).toLocaleDateString('pt-BR') : 'Nunca'}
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
              {strategy.balance.map((position, index) => (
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
                        <p className="font-medium text-gray-100 text-sm">{position.instrument_name}</p>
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
                        {position.amount > 0 ? '+' : ''}
                        {position.amount.toFixed(8)} BTC
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                        {FormatBTCToUsdCurrencyString(Math.abs(position.amount), bitcoin?.btcUsd)}
                      </p>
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
              ))}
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
