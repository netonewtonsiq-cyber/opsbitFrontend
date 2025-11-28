'use client';

import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  DollarSign,
  Edit3,
  InfoIcon,
  RotateCcw,
  Save,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuthenticatedWebSocket } from '@/hooks/useAuthenticatedWebSocket';
import { useInstrumentSubscriptions } from '@/hooks/useInstrumentSubscriptions';
import { FormatBTCToUsdCurrencyString, FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { IRollingEstimate, useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { IOptionOrders } from '@/types/OptionOrders';
import { IUserOptionStrategies, RollingFrequencyEnum, RollingModeEnum } from '@/types/UserOptionStrategies';
import IUserOptionStrategiesTravaHorizontalData from '@/types/UserOptionStrategies/strategies/TravaHorizontal';
import { toast } from 'sonner';
import GeneralData from './components/GeneralData';
import UnmountStrategy from './components/UnmountStrategy';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useInsurancesStore } from '@/store';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

export default function EstrategiaDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const strategyId = params.id as string;

  const {
    getById,
    updateRollingConfig,
    updateDifferentStrikeConfig,
    roll,
    getRollingEstimate,
    isLoading: isUpdating,
  } = useUserOptionStrategiesStore();
  const { get: getTypes, optionStrategiesTypes } = useOptionStrategiesTypesStore();
  const { bitcoin } = useBitcoinStore();
  const {
    get: getInsurances,
    insurances,
  } = useInsurancesStore();

  // WebSocket connection for real-time price updates
  const webSocket = useAuthenticatedWebSocket({
    autoConnect: true,
    autoSubscribeToBtc: true,
  });

  const [strategy, setStrategy] = useState<IUserOptionStrategies | null>(null);
  const [orders, setOrders] = useState<IOptionOrders[]>([]);
  const [source, setSource] = useState<UserIntegrationTypeEnum>();
  const [isLoading, setIsLoading] = useState(true);
  const [isEditingRolling, setIsEditingRolling] = useState(false);
  const [rollingEstimate, setRollingEstimate] = useState<IRollingEstimate | null>(null);
  const [isLoadingEstimate, setIsLoadingEstimate] = useState(false);
  const [showRollConfirmModal, setShowRollConfirmModal] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [rollingConfig, setRollingConfig] = useState<IUserOptionStrategiesTravaHorizontalData['rolling']>({
    mode: RollingModeEnum.MANUAL,
    frequency: RollingFrequencyEnum.WEEKLY,
    valueUsd: 0,
    sendMessage: false,
    minDaysBeforeExpiration: 0,
    isPartial: false,
    apregoamento: {
      enabled: false,
      targetProfit: 0,
      maxWaitTime: 24,
      fallbackToMarket: true,
    },
  });
  const [differentStrikeConfiguration, setDifferentStrikeConfiguration] = useState<{ isActive: boolean; date: string; strike: string; }>();
  const [insurancesOptionsByDate, setInsurancesOptionsByDate] = useState<{ date: string; strikes: string[] }[]>([]);

  // Get instrument names from both rolling estimate positions and strategy balance for real-time price updates
  const instrumentNames = useMemo(() => {
    const instruments = new Set<string>();

    // Add instruments from rolling estimate positions
    if (rollingEstimate?.positions) {
      rollingEstimate.positions.forEach((position) => {
        instruments.add(position.instrument_name);
      });
    }

    // Add instruments from strategy balance (active positions)
    if (strategy?.balance) {
      strategy.balance.forEach((position) => {
        instruments.add(position.instrument_name);
      });
    }

    return Array.from(instruments);
  }, [rollingEstimate?.positions, strategy?.balance]);

  // Subscribe to real-time price updates for the strategy's instruments
  const { instrumentPrices } = useInstrumentSubscriptions({
    webSocket: webSocket.webSocket,
    instrumentNames,
    autoSubscribe: true,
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
        setSource(data.source);
        if (data.strategy.optionStrategyData?.rolling) {
          setRollingConfig(data.strategy.optionStrategyData.rolling);
        }
        if (data.strategy.differentStrikeConfiguration) {
          const { isActive = false, instrumentName = '' } = data.strategy.differentStrikeConfiguration;
          const parts = (instrumentName && instrumentName.length > 0) ? instrumentName.split('-') : ['', '', '', ''];
          const date = parts[1];
          const strike = parts[2];
          setDifferentStrikeConfiguration({ isActive, date, strike });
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

  useEffect(() => {
    if (isEditingRolling) {
      const instrumentsExpiration = instrumentNames.map(name => new Date(name.split('-')[1]).getTime());
      const nearestExpiration = (!!instrumentsExpiration && instrumentsExpiration.length > 0)
        ? instrumentsExpiration.sort((a, b) => a - b)[0]
        : new Date().getTime();

      getInsurances({
        limit: 1000,
        source,
        dateField: 'parsed.expiryTimestamp',
        dateFrom: new Date(nearestExpiration).toISOString(),
        search: '0-P',
        sortField: 'parsed.expiryTimestamp',
        sortOrder: 'asc',
      });
    }
  }, [isEditingRolling, instrumentNames]);

  useEffect(() => {
    const strikesByDate: Record<string, string[]> = {};

    insurances.forEach(insurance => {
      const instrumentName = insurance.data?.instrument_name || insurance.parsed?.instrument_name;
      if (!instrumentName) return null;
      const parts = instrumentName.split('-');
      const date = parts[1];
      const strike = parts[2];

      if (new Date(date).getDay() !== 5) return;

      if (!strikesByDate[date]) strikesByDate[date] = [];
      strikesByDate[date].push(strike);
      strikesByDate[date].sort((a, b) => parseInt(a) - parseInt(b));
    });

    setInsurancesOptionsByDate(Object.keys(strikesByDate).map(date => ({ date, strikes: strikesByDate[date] })));    
  }, [insurances])

  const handleSaveRolling = async () => {
    const instrumentDate = differentStrikeConfiguration?.date;
    const instrumentStrike = differentStrikeConfiguration?.strike;
    
    const source = strategy?.balance?.[0]?.instrument_name?.endsWith('-USDT')
      ? UserIntegrationTypeEnum.bybit
      : UserIntegrationTypeEnum.deribit;

    const instrumentNameSuffix = source === UserIntegrationTypeEnum.bybit ? '-USDT' : '';
  
    const differentStrikeConfigurationPayload = {
      isActive: differentStrikeConfiguration?.isActive || false,
      instrumentName: (instrumentDate && instrumentStrike) ? `BTC-${instrumentDate}-${instrumentStrike}-P${instrumentNameSuffix}` : ''
    }

    const success = await updateRollingConfig(strategyId, rollingConfig);
    const successUpdatingDifferentStrike = await updateDifferentStrikeConfig(strategyId, differentStrikeConfigurationPayload);

    if (success && successUpdatingDifferentStrike) {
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
  
    if (strategy?.differentStrikeConfiguration) {
      const { isActive = false, instrumentName = '' } = strategy.differentStrikeConfiguration;
      const parts = (instrumentName && instrumentName.length > 0) ? instrumentName.split('-') : ['', '', '', ''];
      const date = parts[1];
      const strike = parts[2];
      setDifferentStrikeConfiguration({ isActive, date, strike });
    } else {
      setDifferentStrikeConfiguration({ isActive: false, date: '', strike: '' });
    }
  
    setIsEditingRolling(false);
  };

  const handleRollClick = () => {
    setShowRollConfirmModal(true);
  };

  const handleRollConfirm = async () => {
    setShowRollConfirmModal(false);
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

  const handleRollCancel = () => {
    setShowRollConfirmModal(false);
  };

  const handleRefreshOrders = async () => {
    setIsLoadingOrders(true);
    const data = await getById(strategyId);
    if (data) {
      setOrders(data.orders);
      toast.success('Ordens atualizadas com sucesso');
    } else {
      toast.error('Erro ao atualizar ordens');
    }
    setIsLoadingOrders(false);
  };

  const getStrategyTypeName = () => {
    if (!strategy?.optionStrategyTypeId) return 'Estratégia';
    const type = optionStrategiesTypes.find((t) => t._id === strategy.optionStrategyTypeId);
    return type?.name || 'Estratégia';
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

  const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
    ? bitcoin?.btcUsd
    : 1;

  const btcPriceDivisor = source === UserIntegrationTypeEnum.deribit
    ? 1
    : (bitcoin?.btcUsd || 1);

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
        <GeneralData strategy={strategy} instrumentPrices={instrumentPrices} />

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
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={loadRollingEstimate} disabled={isLoadingEstimate}>
                    {isLoadingEstimate ? 'Atualizando...' : 'Atualizar'}
                  </Button>
                  <Button
                    onClick={handleRollClick}
                    disabled={isUpdating || (rollingEstimate ? !rollingEstimate.canRoll : false)}
                    variant="outline"
                    className="flex items-center gap-2 bg-red-500/30 hover:bg-red-500/50 transition-colors"
                  >
                    <RotateCcw size={16} />
                    {isUpdating ? 'Processando...' : 'Rolar Estratégia'}
                  </Button>
                </div>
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
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2 border border-primary/10 rounded-md">
                        <p className="text-sm text-muted-foreground">Lucro de Mercado</p>
                        <p
                          className={`text-lg font-bold ${
                            rollingEstimate.estimates.legsProfit >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.legsProfit, btcPriceMultiplier)}
                        </p>
                      </div>
                      {(source === UserIntegrationTypeEnum.deribit || source === UserIntegrationTypeEnum.deribitTestnet) && (
                        <div className="flex items-center justify-between p-2 border border-primary/10 rounded-md">
                          <p className="text-sm text-muted-foreground">Lucro Combo</p>
                          <p
                            className={`text-lg font-bold ${
                              rollingEstimate.estimates.comboProfit >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.comboProfit, bitcoin?.btcUsd)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Current positions section - Only show short positions (amount < 0) */}
                  {rollingEstimate.positions && rollingEstimate.positions.filter((p) => p.amount < 0).length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-3">Put a ser rolada:</h4>
                      <div className="space-y-2">
                        {rollingEstimate.positions
                          .filter((position) => position.amount < 0) // Only show short positions
                          .map((position, index) => {
                            // Get real-time price data for this instrument
                            const realTimePrice = instrumentPrices.get(position.instrument_name);
                            const currentPrice =
                              realTimePrice?.marketPrice || realTimePrice?.currentPrice || position.currentPrice;
                            const bidPrice = realTimePrice?.bidPrice || position.bidPrice;
                            const askPrice = realTimePrice?.askPrice || position.askPrice;
                            const hasRealTimeData = !!realTimePrice;

                            return (
                              <div
                                key={index}
                                className="flex items-center justify-between p-3 bg-blue-50/10 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800"
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-sm">{position.instrument_name}</p>
                                    {hasRealTimeData && (
                                      <div
                                        className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
                                        title="Preço em tempo real"
                                      />
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span>Quantidade: {position.amount}</span>
                                    <span>• Preço Atual: {currentPrice.toFixed(4)} BTC</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span>Bid: {bidPrice.toFixed(4)} BTC</span>
                                    <span>• Ask: {askPrice.toFixed(4)} BTC</span>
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
                                    {position.apregoamentoProfit !== undefined && (
                                      <div>
                                        <p className="text-xs text-muted-foreground">Lucro Apregoamento</p>
                                        <p
                                          className={`font-medium text-sm ${
                                            position.apregoamentoProfit >= 0 ? 'text-green-600' : 'text-red-600'
                                          }`}
                                        >
                                          {FormatBTCToUsdCurrencyString(position.apregoamentoProfit, bitcoin?.btcUsd)}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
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

        {/* Rolling Configuration */}
        {strategy && strategy.status !== 'INACTIVE' && (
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

                    {/* <div className="grid gap-2">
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
                  </div> */}

                    <div className="grid gap-2">
                      <Label htmlFor="rollingValueUsd">Lucro USD</Label>
                      <Input
                        id="rollingValueUsd"
                        type="number"
                        step="0.01"
                        placeholder="Insira o valor do lucro almejado"
                        value={rollingConfig?.valueUsd}
                        onChange={(e) =>
                          setRollingConfig((prev) => ({ ...prev, valueUsd: parseFloat(e.target.value) }))
                        }
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="minDaysBeforeExpiration">Dias mínimos antes do vencimento</Label>
                      <Input
                        id="minDaysBeforeExpiration"
                        type="number"
                        min="0"
                        placeholder="Insira o número de dias"
                        value={rollingConfig?.minDaysBeforeExpiration}
                        onChange={(e) =>
                          setRollingConfig((prev) => ({
                            ...prev,
                            minDaysBeforeExpiration: parseInt(e.target.value),
                          }))
                        }
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="rollingMode">Rolling para Strike Diferente</Label>
                      <div className='flex items-center gap-2'>
                        <Select
                          value={differentStrikeConfiguration?.date}
                          onValueChange={(value) => {
                            setDifferentStrikeConfiguration({ isActive: true, date: value, strike: '' });
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecione uma data" />
                          </SelectTrigger>
                          <SelectContent>
                            {insurancesOptionsByDate.map((obj, index) => (
                              <SelectItem key={index} value={obj.date}>
                                {obj.date}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select
                          value={differentStrikeConfiguration?.strike}
                          onValueChange={(value) => {
                            setDifferentStrikeConfiguration(prev => prev ? ({ ...prev, strike: value }) : undefined);
                          }}
                          disabled={!differentStrikeConfiguration?.date}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecione um strike" />
                          </SelectTrigger>
                          <SelectContent>
                            {differentStrikeConfiguration?.date && insurancesOptionsByDate.find(obj => obj.date === differentStrikeConfiguration.date)?.strikes.map((strike, index) => (
                              <SelectItem key={index} value={strike}>
                                {strike}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDifferentStrikeConfiguration({ isActive: false, date: '', strike: '' })}
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </div>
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
                <div className="space-y-6">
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
                        {getFrequencyDisplay(rollingConfig?.frequency || RollingFrequencyEnum.WEEKLY)}
                      </p>
                    </div>
                    <div>
                      <div className='flex items-center gap-2'>
                        <Label className="text-sm font-medium">Valor USD</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className='w-4 h-4 text-blue-500' />
                            </TooltipTrigger>
                            <TooltipContent>
                              Caso o valor da ordem seja menor ou igual a 5 usd para cada 0,1 contratos, a OpsBit tentará rolar imediatamente por este valor!
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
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
                      <Label className="text-sm font-medium">Rolling para Strike Diferente</Label>
                      <p className="text-sm text-muted-foreground">{strategy?.differentStrikeConfiguration?.isActive ? `Sim | ${strategy?.differentStrikeConfiguration?.instrumentName}` : 'Não'}</p>
                    </div>
                  </div>

                  {/* Apregoamento Configuration Display */}
                  {/* {rollingConfig?.apregoamento && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h4 className="text-sm font-medium mb-3 text-blue-900 dark:text-blue-100">
                      Configuração de Apregoamento
                    </h4>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <Label className="text-sm font-medium">Apregoamento Ativado</Label>
                        <p className="text-sm text-muted-foreground">
                          {rollingConfig.apregoamento.enabled ? 'Sim' : 'Não'}
                        </p>
                      </div>
                      {rollingConfig.apregoamento.enabled && (
                        <>
                          <div>
                            <Label className="text-sm font-medium">Lucro Alvo (USD)</Label>
                            <p className="text-sm text-muted-foreground">
                              ${rollingConfig.apregoamento.targetProfit || 0}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium">Tempo Máximo de Espera</Label>
                            <p className="text-sm text-muted-foreground">
                              {rollingConfig.apregoamento.maxWaitTime || 24} horas
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium">Fallback para Mercado</Label>
                            <p className="text-sm text-muted-foreground">
                              {rollingConfig.apregoamento.fallbackToMarket ? 'Sim' : 'Não'}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )} */}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Rolling History & Profits */}
        {strategy?.profits && strategy.profits.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Histórico de Rolagens
              </CardTitle>
              <CardDescription>Detalhes de cada rolagem executada e seus respectivos lucros.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <p className="text-sm text-muted-foreground mb-1">Total de Rolagens</p>
                    <p className="text-2xl font-bold">{strategy.profits.length}</p>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-sm text-muted-foreground mb-1">Lucro Total (BTC)</p>
                    <p className="text-2xl font-bold text-green-600">
                      {strategy.profits.reduce((acc, p) => acc + p.profit/btcPriceDivisor, 0).toFixed(8)} BTC
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-sm text-muted-foreground mb-1">Lucro Total (USD)</p>
                    <p className="text-2xl font-bold text-green-600">
                      {FormatBTCToUsdCurrencyString(
                        strategy.profits.reduce((acc, p) => acc + p.profit, 0),
                        btcPriceMultiplier,
                      )}
                    </p>
                  </div>
                </div>

                {/* Rolling History Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Roll #</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead>Instrumento</TableHead>
                        <TableHead>Quantidade</TableHead>
                        <TableHead>Lucro (BTC)</TableHead>
                        <TableHead>Lucro (USD)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[...strategy.profits]
                        .sort((a, b) => b.rollNumber - a.rollNumber)
                        .map((profit) => (
                          <TableRow key={profit._id || profit.rollNumber}>
                            <TableCell className="font-medium">#{profit.rollNumber}</TableCell>
                            <TableCell>
                              {new Date(profit.rollDate).toLocaleDateString('pt-BR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </TableCell>
                            <TableCell className="font-mono text-sm">{profit.instrument_name}</TableCell>
                            <TableCell>{profit.amount}</TableCell>
                            <TableCell>
                              <span className={`font-medium ${profit.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {profit.profit >= 0 ? '+' : ''}
                                {(profit.profit / btcPriceDivisor).toFixed(8)} BTC
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className={`font-medium ${profit.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {FormatBTCToUsdCurrencyString(profit.profit, btcPriceMultiplier)}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Average Profit */}
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Lucro Médio por Rolagem</p>
                      <p className="text-lg font-bold text-blue-600">
                        {(strategy.profits.reduce((acc, p) => acc + p.profit/btcPriceDivisor, 0) / strategy.profits.length).toFixed(8)}{' '}
                        BTC
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Em USD</p>
                      <p className="text-lg font-bold text-blue-600">
                        {FormatBTCToUsdCurrencyString(
                          strategy.profits.reduce((acc, p) => acc + p.profit, 0) / strategy.profits.length,
                          btcPriceMultiplier,
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Orders */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Ordens da Estratégia</CardTitle>
                <CardDescription>Histórico de ordens executadas para esta estratégia.</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefreshOrders}
                disabled={isLoadingOrders}
                className="flex items-center gap-2"
              >
                <RotateCcw className={`w-4 h-4 ${isLoadingOrders ? 'animate-spin' : ''}`} />
                {isLoadingOrders ? 'Atualizando...' : 'Atualizar'}
              </Button>
            </div>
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
                        {!order.instrumentName?.endsWith('USDT') && (
                          <>
                            <TableCell>{order.priceRequested ? `${order.priceRequested.toFixed(4)} BTC` : '—'}</TableCell>
                            <TableCell>{order.priceExecuted ? `${order.priceExecuted.toFixed(4)} BTC` : '—'}</TableCell>
                          </>
                        )}
                        {order.instrumentName?.endsWith('USDT') && (
                          <>
                            <TableCell>{order.priceRequested ? `${order.priceRequested.toFixed(2)} USD` : '—'}</TableCell>
                            <TableCell>{order.priceExecuted ? `${order.priceExecuted.toFixed(2)} USD` : '—'}</TableCell>
                          </>
                        )}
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
                      {strategy?.optionStrategyData?.maxStructuralRiskUsd ?? '-'}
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

        {/* Selected Options Cards - Temporarily commented out due to type mismatch */}
        {/*
        TODO: Fix type mismatch - selectedPair property doesn't exist in IUserOptionStrategiesTravaHorizontalData
        This section needs to be updated to match the actual data structure from the API
        */}

        {/* Unmount Strategy Card */}
        <UnmountStrategy strategy={strategy} />
      </div>

      {/* Roll Confirmation Modal */}
      <Dialog open={showRollConfirmModal} onOpenChange={setShowRollConfirmModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <DialogTitle>Confirmar Rolling da Estratégia</DialogTitle>
                <DialogDescription className="mt-1">Tem certeza que deseja rolar esta estratégia?</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="py-4">
            <div className="p-4 bg-amber-950/20 rounded-lg border border-amber-800">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-amber-900 dark:text-amber-100 mb-1">Aviso Importante</p>
                  <p className="text-amber-800 dark:text-amber-200">
                    Esta ação irá fechar as posições atuais e abrir novas posições com vencimento posterior. Esta
                    operação não pode ser desfeita.
                  </p>
                </div>
              </div>
            </div>

            {/* Show rolling estimate summary if available */}
            {rollingEstimate && (
              <div className="mt-4 p-4 bg-blue-950/20 rounded-lg border border-blue-800">
                <h4 className="text-sm font-medium mb-3 text-blue-900 dark:text-blue-100">Resumo da Estimativa</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Lucro de Mercado:</span>
                    <span
                      className={`font-medium ${
                        rollingEstimate.estimates.legsProfit >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.legsProfit, btcPriceMultiplier)}
                    </span>
                  </div>
                  {(source === UserIntegrationTypeEnum.deribit || source === UserIntegrationTypeEnum.deribitTestnet) && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Lucro Combo:</span>
                      <span
                        className={`font-medium ${
                          rollingEstimate.estimates.comboProfit >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.comboProfit, btcPriceMultiplier)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleRollCancel} disabled={isUpdating}>
              Cancelar
            </Button>
            <Button
              onClick={handleRollConfirm}
              disabled={isUpdating}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isUpdating ? (
                <>
                  <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Confirmar Rolling
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
