'use client';

import {
  Activity,
  ArrowLeft,
  Calendar,
  DollarSign,
  Edit3,
  RotateCcw,
  Save,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FormatBTCToUsdCurrencyString, FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { IRollingEstimate, useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { IOptionOrders } from '@/types/OptionOrders';
import { IUserOptionStrategies, RollingFrequencyEnum, RollingModeEnum } from '@/types/UserOptionStrategies';
import IUserOptionStrategiesTravaHorizontalData from '@/types/UserOptionStrategies/strategies/TravaHorizontal';
import { toast } from 'sonner';

export default function EstrategiaDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const strategyId = params.id as string;

  const {
    getById,
    updateRollingConfig,
    roll,
    unmount,
    getRollingEstimate,
    isLoading: isUpdating,
  } = useUserOptionStrategiesStore();
  const { get: getTypes, optionStrategiesTypes } = useOptionStrategiesTypesStore();
  const { bitcoin } = useBitcoinStore();

  const [strategy, setStrategy] = useState<IUserOptionStrategies | null>(null);
  const [orders, setOrders] = useState<IOptionOrders[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditingRolling, setIsEditingRolling] = useState(false);
  const [rollingEstimate, setRollingEstimate] = useState<IRollingEstimate | null>(null);
  const [isLoadingEstimate, setIsLoadingEstimate] = useState(false);
  const [rollingConfig, setRollingConfig] = useState<IUserOptionStrategiesTravaHorizontalData['rolling']>({
    mode: RollingModeEnum.AUTOMATIC,
    frequency: RollingFrequencyEnum.DAILY,
    valueUsd: 0,
    sendMessage: false,
    minDaysBeforeExpiration: 0,
    isPartial: false,
  });

  // Load rolling estimate
  const loadRollingEstimate = useCallback(async () => {
    if (!strategy || strategy.status !== 'ACTIVE') return;

    setIsLoadingEstimate(true);
    const estimate = await getRollingEstimate(strategyId);
    setRollingEstimate(estimate);
    setIsLoadingEstimate(false);
  }, [strategy, strategyId, getRollingEstimate]);

  // Load strategy data
  useEffect(() => {
    const loadStrategy = async () => {
      setIsLoading(true);
      const data = await getById(strategyId);
      if (data) {
        setStrategy(data.strategy);
        setOrders(data.orders);
        if (data.strategy.optionStrategyData?.rolling) {
          setRollingConfig(data.strategy.optionStrategyData.rolling);
        }
      } else {
        toast.error('Estratégia não encontrada');
        router.push('/estrategias');
      }
      setIsLoading(false);
    };

    if (strategyId) {
      loadStrategy();
    }
  }, [strategyId, getById, router]);

  // Load rolling estimate when strategy is loaded
  useEffect(() => {
    if (strategy && strategy.status === 'ACTIVE') {
      loadRollingEstimate();
    }
  }, [strategy, loadRollingEstimate]);

  // Load strategy types if not already loaded
  useEffect(() => {
    if (optionStrategiesTypes.length === 0) {
      getTypes();
    }
  }, [optionStrategiesTypes.length, getTypes]);

  const handleSaveRolling = async () => {
    const success = await updateRollingConfig(strategyId, rollingConfig);
    if (success) {
      toast.success('Configuração de rolling atualizada com sucesso');
      setIsEditingRolling(false);
      // Reload strategy data
      const data = await getById(strategyId);
      if (data) {
        setStrategy(data.strategy);
        setOrders(data.orders);
      }
    }
  };

  const handleCancelEdit = () => {
    if (strategy?.optionStrategyData?.rolling) {
      setRollingConfig(strategy.optionStrategyData.rolling);
    }
    setIsEditingRolling(false);
  };

  const handleRoll = async () => {
    const success = await roll(strategyId);
    if (success) {
      // Reload strategy data to reflect changes
      const data = await getById(strategyId);
      if (data) {
        setStrategy(data.strategy);
        setOrders(data.orders);
      }
    }
  };

  const handleUnmount = async () => {
    // Show confirmation dialog
    const confirmed = window.confirm(
      'Tem certeza que deseja desmontar esta estratégia? Esta ação não pode ser desfeita.',
    );

    if (confirmed) {
      const success = await unmount(strategyId);
      if (success) {
        // Redirect to strategies list after successful unmount
        router.push('/estrategias');
      }
    }
  };

  const getStrategyTypeName = () => {
    if (!strategy?.optionStrategyTypeId) return 'Estratégia';
    const type = optionStrategiesTypes.find((t) => t._id === strategy.optionStrategyTypeId);
    return type?.name || 'Estratégia';
  };

  const getStatusDisplay = (status?: string) => {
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
        return '—';
    }
  };

  const getModeDisplay = (mode: string) => {
    switch (mode) {
      case 'AUTOMATIC':
        return 'Automático';
      case 'MANUAL':
        return 'Manual';
      default:
        return mode;
    }
  };

  const getFrequencyDisplay = (frequency: string) => {
    switch (frequency) {
      case 'DAILY':
        return 'Diário';
      case 'WEEKLY':
        return 'Semanal';
      case 'BIWEEKLY':
        return 'Quinzenal';
      case 'MONTHLY':
        return 'Mensal';
      default:
        return frequency;
    }
  };

  const getOrderStatusDisplay = (status?: string) => {
    switch (status) {
      case 'FILLED':
        return 'Executado';
      case 'CANCELLED':
        return 'Cancelado';
      case 'PENDING':
        return 'Pendente';
      case 'ERROR':
        return 'Erro';
      default:
        return status || '—';
    }
  };

  const getOrderSideDisplay = (side?: string) => {
    switch (side) {
      case 'BUY':
        return 'Compra';
      case 'SELL':
        return 'Venda';
      default:
        return side || '—';
    }
  };

  const getStatusBadgeVariant = (status?: string) => {
    switch (status) {
      case 'FILLED':
        return 'default';
      case 'CANCELLED':
        return 'secondary';
      case 'PENDING':
        return 'outline';
      case 'ERROR':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="mb-6 flex items-center gap-4">
          <Skeleton className="h-6 w-6" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!strategy) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="text-center">
          <p className="text-muted-foreground">Estratégia não encontrada</p>
          <Button asChild className="mt-4">
            <Link href="/estrategias">
              <ArrowLeft /> Voltar às estratégias
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/estrategias">
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">{getStrategyTypeName()}</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Criada em {strategy.createdAt ? new Date(strategy.createdAt).toLocaleDateString('pt-BR') : '—'}
          </p>
        </div>
      </header>

      <div className="space-y-6">
        {/* Strategy Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
            <CardDescription>Dados básicos da estratégia.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <Label className="text-sm font-medium">Status</Label>
                <p className="text-sm text-muted-foreground">{getStatusDisplay(strategy.status)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Ativa</Label>
                <p className="text-sm text-muted-foreground">{strategy.isActive ? 'Sim' : 'Não'}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Habilitada</Label>
                <p className="text-sm text-muted-foreground">{strategy.isEnabled ? 'Sim' : 'Não'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Balance Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Saldo e Posições
            </CardTitle>
            <CardDescription>Posições atuais em cada instrumento da estratégia.</CardDescription>
          </CardHeader>
          <CardContent>
            {strategy.balance && strategy.balance.length > 0 ? (
              <div className="space-y-3">
                {strategy.balance.map((position, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{position.instrument_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {position.amount > 0
                          ? 'Posição Comprada'
                          : position.amount < 0
                          ? 'Posição Vendida'
                          : 'Posição Zerada'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-medium text-sm ${
                          position.amount > 0
                            ? 'text-green-600'
                            : position.amount < 0
                            ? 'text-red-600'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {position.amount > 0 ? '+' : ''}
                        {position.amount.toFixed(8)} BTC
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {FormatBTCToUsdCurrencyString(Math.abs(position.amount), bitcoin?.btcUsd)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Activity className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Nenhuma posição encontrada</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Métricas Financeiras
            </CardTitle>
            <CardDescription>Informações detalhadas sobre performance e risco da estratégia.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <DollarSign className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Custo Inicial</p>
                  <p className="font-semibold">
                    {strategy.initialCost !== undefined ? FormatPriceToUsdCurrencyString(strategy.initialCost) : '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div
                  className={`p-2 rounded-lg ${
                    (strategy.currentProfit ?? 0) >= 0 ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'
                  }`}
                >
                  {(strategy.currentProfit ?? 0) >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Lucro/Prejuízo Atual</p>
                  <p
                    className={`font-semibold ${
                      (strategy.currentProfit ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {strategy.currentProfit !== undefined
                      ? FormatBTCToUsdCurrencyString(strategy.currentProfit, bitcoin?.btcUsd)
                      : '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                  <TrendingDown className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Risco Máximo</p>
                  <p className="font-semibold text-orange-600">
                    {strategy.riskMax !== undefined ? FormatPriceToUsdCurrencyString(strategy.riskMax) : '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <TrendingDown className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Risco Atual</p>
                  <p className="font-semibold text-yellow-600">
                    {strategy.currentRisk !== undefined ? FormatPriceToUsdCurrencyString(strategy.currentRisk) : '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <RotateCcw className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Rolagens</p>
                  <p className="font-semibold">
                    {strategy.currentRolls !== undefined && strategy.maxRolls !== undefined
                      ? `${strategy.currentRolls}/${strategy.maxRolls}`
                      : strategy.currentRolls !== undefined
                      ? `${strategy.currentRolls}`
                      : '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                  <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Última Rolagem</p>
                  <p className="font-semibold">
                    {strategy.lastRollDate ? new Date(strategy.lastRollDate).toLocaleDateString('pt-BR') : 'Nunca'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rolling Estimate */}
        {strategy && strategy.status === 'ACTIVE' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <RotateCcw className="w-5 h-5" />
                    Estimativa de Rolling
                  </CardTitle>
                  <CardDescription>Previsão do resultado se executar rolling agora.</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={loadRollingEstimate} disabled={isLoadingEstimate}>
                  {isLoadingEstimate ? 'Atualizando...' : 'Atualizar'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingEstimate ? (
                <div className="space-y-3">
                  <div className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                  <div className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                  <div className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                </div>
              ) : rollingEstimate ? (
                <div className="space-y-6">
                  {/* Summary metrics */}
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 mb-6">
                    <h4 className="text-sm font-medium mb-3 text-primary">Resumo da Estimativa</h4>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Lucro de Mercado</p>
                        <p
                          className={`text-lg font-bold ${
                            rollingEstimate.estimates.totalMarketProfit >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.totalMarketProfit, bitcoin?.btcUsd)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Lucro Combo</p>
                        <p
                          className={`text-lg font-bold ${
                            rollingEstimate.estimates.totalComboProfit >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.totalComboProfit, bitcoin?.btcUsd)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Lucro Recomendado</p>
                        <p
                          className={`text-lg font-bold ${
                            rollingEstimate.estimates.recommendedProfit >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.recommendedProfit, bitcoin?.btcUsd)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Strategy information */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                      <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <DollarSign className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Lucro Atual da Estratégia</p>
                        <p className="font-semibold">
                          {FormatBTCToUsdCurrencyString(rollingEstimate.currentProfit, bitcoin?.btcUsd)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                        <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total de Posições</p>
                        <p className="font-semibold">{rollingEstimate.totalPositions}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                        <Activity className="w-4 h-4 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Posições Ativas</p>
                        <p className="font-semibold">{rollingEstimate.activePositions}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                        <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Execução Recomendada</p>
                        <p className="font-semibold">
                          {rollingEstimate.estimates.useComboExecution ? 'Combo' : 'Mercado'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Current positions section */}
                  {rollingEstimate.positions && rollingEstimate.positions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-3">Posições Atuais</h4>
                      <div className="space-y-2">
                        {rollingEstimate.positions.map((position, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-blue-50/10 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800"
                          >
                            <div>
                              <p className="font-medium text-sm">{position.instrument_name}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>Quantidade: {position.amount}</span>
                                <span>• Preço Atual: {position.currentPrice.toFixed(4)} BTC</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>Bid: {position.bidPrice.toFixed(4)} BTC</span>
                                <span>• Ask: {position.askPrice.toFixed(4)} BTC</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="space-y-1">
                                <div>
                                  <p className="text-xs text-muted-foreground">Lucro Mercado</p>
                                  <p
                                    className={`font-medium text-sm ${
                                      position.marketProfit >= 0 ? 'text-green-600' : 'text-red-600'
                                    }`}
                                  >
                                    {FormatBTCToUsdCurrencyString(position.marketProfit, bitcoin?.btcUsd)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Lucro Combo</p>
                                  <p
                                    className={`font-medium text-sm ${
                                      position.comboProfit >= 0 ? 'text-green-600' : 'text-red-600'
                                    }`}
                                  >
                                    {FormatBTCToUsdCurrencyString(position.comboProfit, bitcoin?.btcUsd)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <RotateCcw className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Estimativa de rolling não disponível</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Clique em &quot;Atualizar&quot; para tentar novamente
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Integration Information */}
        {/* {strategy.userIntegrationId && (
          <Card>
            <CardHeader>
              <CardTitle>Informações da Integração</CardTitle>
              <CardDescription>Detalhes da corretora conectada.</CardDescription>
            </CardHeader>
            <CardContent>
              {(() => {
                const integration = userIntegrations.find((int) => int._id === strategy.userIntegrationId);
                return integration ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <Label className="text-sm font-medium">Nome da Integração</Label>
                      <p className="text-sm text-muted-foreground">{integration.integrationData?.name || '—'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <Badge
                        className={integration.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                      >
                        {integration.isActive ? 'Ativa' : 'Inativa'}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Conectada em</Label>
                      <p className="text-sm text-muted-foreground">
                        {integration.createdAt ? new Date(integration.createdAt).toLocaleDateString('pt-BR') : '—'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-muted-foreground">Integração não encontrada</p>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        )} */}

        {/* Strategy Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações da Estratégia</CardTitle>
            <CardDescription>Execute ações sobre esta estratégia.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleRoll}
                  disabled={
                    isUpdating || strategy.status === 'INACTIVE' || (rollingEstimate ? !rollingEstimate.canRoll : false)
                  }
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RotateCcw size={16} />
                  {isUpdating ? 'Processando...' : 'Rolar Estratégia'}
                </Button>
                {rollingEstimate && strategy.status === 'ACTIVE' && (
                  <div className="text-xs text-center space-y-1">
                    <p
                      className={`${
                        rollingEstimate.estimates.recommendedProfit >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      Lucro recomendado:{' '}
                      {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.recommendedProfit, bitcoin?.btcUsd)}
                    </p>
                  </div>
                )}
              </div>
              <Button
                onClick={handleUnmount}
                disabled={isUpdating}
                variant="destructive"
                className="flex items-center gap-2"
              >
                <Trash2 size={16} />
                {isUpdating ? 'Processando...' : 'Desmontar Estratégia'}
              </Button>
            </div>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Rolar:</strong> Executa o rolling da estratégia de acordo com as configurações definidas.
              </p>
              <p>
                <strong>Desmontar:</strong> Remove completamente a estratégia do sistema. Esta ação não pode ser
                desfeita.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Strategy Parameters */}
        {strategy.optionStrategyData && (
          <Card>
            <CardHeader>
              <CardTitle>Parâmetros da Estratégia</CardTitle>
              <CardDescription>Configurações específicas da estratégia.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Vencimento Máximo</p>
                    <p className="font-semibold">{strategy.optionStrategyData.maxExpiration || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                    <Activity className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Quantidade de Contratos</p>
                    <p className="font-semibold">{strategy.optionStrategyData.contractQuantity || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                    <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Risco Estrutural Máximo</p>
                    <p className="font-semibold text-red-600">
                      {strategy.optionStrategyData.maxStructuralRiskUsd
                        ? FormatPriceToUsdCurrencyString(strategy.optionStrategyData.maxStructuralRiskUsd)
                        : '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <DollarSign className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Tipo de Opção</p>
                    <p className="font-semibold">{strategy.optionStrategyData.optionType || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                    <TrendingUp className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Strike Máximo Put Vendida</p>
                    <p className="font-semibold">
                      {strategy.optionStrategyData.maxStrikeSoldPut
                        ? FormatPriceToUsdCurrencyString(strategy.optionStrategyData.maxStrikeSoldPut)
                        : '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                    <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Semanas Mín. Entre Vencimentos</p>
                    <p className="font-semibold">
                      {strategy.optionStrategyData.minWeeksBetweenExpirations
                        ? `${strategy.optionStrategyData.minWeeksBetweenExpirations} semanas`
                        : '—'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rolling Configuration */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Configuração de Rolling</CardTitle>
                <CardDescription>Configure as regras de rolling para a estratégia.</CardDescription>
              </div>
              {!isEditingRolling && (
                <Button variant="outline" size="sm" onClick={() => setIsEditingRolling(true)}>
                  <Edit3 /> Editar
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isEditingRolling ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="rollingMode">Modo de rolling</Label>
                    <Select
                      value={rollingConfig?.mode}
                      onValueChange={(value) =>
                        setRollingConfig((prev) => ({ ...prev, mode: value as RollingModeEnum }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o modo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={RollingModeEnum.AUTOMATIC}>Automático</SelectItem>
                        <SelectItem value={RollingModeEnum.MANUAL}>Manual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="rollingFrequency">Frequência</Label>
                    <Select
                      value={rollingConfig?.frequency}
                      onValueChange={(value) =>
                        setRollingConfig((prev) => ({
                          ...prev,
                          frequency: value as RollingFrequencyEnum,
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione a frequência" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DAILY">Diário</SelectItem>
                        <SelectItem value="WEEKLY">Semanal</SelectItem>
                        <SelectItem value="BIWEEKLY">Quinzenal</SelectItem>
                        <SelectItem value="MONTHLY">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="rollingValueUsd">Valor USD</Label>
                    <Input
                      id="rollingValueUsd"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="100"
                      value={rollingConfig?.valueUsd}
                      onChange={(e) =>
                        setRollingConfig((prev) => ({ ...prev, valueUsd: parseFloat(e.target.value) || 0 }))
                      }
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="minDaysBeforeExpiration">Dias mínimos antes do vencimento</Label>
                    <Input
                      id="minDaysBeforeExpiration"
                      type="number"
                      min="0"
                      placeholder="7"
                      value={rollingConfig?.minDaysBeforeExpiration}
                      onChange={(e) =>
                        setRollingConfig((prev) => ({
                          ...prev,
                          minDaysBeforeExpiration: parseInt(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="sendMessage"
                      checked={rollingConfig?.sendMessage}
                      onCheckedChange={(checked) => setRollingConfig((prev) => ({ ...prev, sendMessage: checked }))}
                      disabled
                    />
                    <Label htmlFor="sendMessage">Enviar mensagem</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isPartial"
                      checked={rollingConfig?.isPartial}
                      onCheckedChange={(checked) => setRollingConfig((prev) => ({ ...prev, isPartial: checked }))}
                      disabled
                    />
                    <Label htmlFor="isPartial">Rolling parcial</Label>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleSaveRolling} disabled={isUpdating}>
                    <Save /> {isUpdating ? 'Salvando...' : 'Salvar'}
                  </Button>
                  <Button variant="outline" onClick={handleCancelEdit}>
                    <X /> Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Label className="text-sm font-medium">Modo</Label>
                  <p className="text-sm text-muted-foreground">
                    {getModeDisplay(rollingConfig?.mode || RollingModeEnum.AUTOMATIC)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Frequência</Label>
                  <p className="text-sm text-muted-foreground">
                    {getFrequencyDisplay(rollingConfig?.frequency || RollingFrequencyEnum.DAILY)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Valor USD</Label>
                  <p className="text-sm text-muted-foreground">${rollingConfig?.valueUsd}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Dias Mínimos Antes do Vencimento</Label>
                  <p className="text-sm text-muted-foreground">{rollingConfig?.minDaysBeforeExpiration} dias</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Enviar Mensagem</Label>
                  <p className="text-sm text-muted-foreground">{rollingConfig?.sendMessage ? 'Sim' : 'Não'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Rolling Parcial</Label>
                  <p className="text-sm text-muted-foreground">{rollingConfig?.isPartial ? 'Sim' : 'Não'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Controle Manual</Label>
                  <p className="text-sm text-muted-foreground">
                    {rollingConfig?.mode === RollingModeEnum.MANUAL ? 'Sim' : 'Não'}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Ordens da Estratégia</CardTitle>
            <CardDescription>Histórico de ordens executadas para esta estratégia.</CardDescription>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nenhuma ordem encontrada para esta estratégia.</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Instrumento</TableHead>
                      <TableHead>Lado</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Preço Solicitado</TableHead>
                      <TableHead>Preço Executado</TableHead>
                      <TableHead>Quantidade Executada</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Roll?</TableHead>
                      <TableHead>Data Execução</TableHead>
                      <TableHead>Criado em</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order._id}>
                        <TableCell className="font-medium">{order.instrumentName || '—'}</TableCell>
                        <TableCell>
                          <Badge className={`${order.side === 'BUY' ? 'bg-green-500' : 'bg-red-400'} w-full`}>
                            {getOrderSideDisplay(order.side)}
                          </Badge>
                        </TableCell>
                        <TableCell>{order.amount || '—'}</TableCell>
                        <TableCell>{order.priceRequested ? `${order.priceRequested.toFixed(4)} BTC` : '—'}</TableCell>
                        <TableCell>{order.priceExecuted ? `${order.priceExecuted.toFixed(4)} BTC` : '—'}</TableCell>
                        <TableCell>{order.filledAmount || '—'}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              getStatusBadgeVariant(order.status) as 'default' | 'secondary' | 'outline' | 'destructive'
                            }
                          >
                            {getOrderStatusDisplay(order.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={order.isRoll ? 'default' : 'outline'}>{order.isRoll ? 'Sim' : 'Não'}</Badge>
                        </TableCell>
                        <TableCell>
                          {order.filledAt ? new Date(order.filledAt).toLocaleDateString('pt-BR') : '—'}
                        </TableCell>
                        <TableCell>
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR') : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Selected Options Cards - Temporarily commented out due to type mismatch */}
        {/*
        TODO: Fix type mismatch - selectedPair property doesn't exist in IUserOptionStrategiesTravaHorizontalData
        This section needs to be updated to match the actual data structure from the API
        */}
      </div>
    </div>
  );
}
