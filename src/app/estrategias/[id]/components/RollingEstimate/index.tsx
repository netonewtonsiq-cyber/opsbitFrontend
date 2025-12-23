'use client';

import { RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthenticatedWebSocket } from '@/hooks/useAuthenticatedWebSocket';
import { useInstrumentSubscriptions } from '@/hooks/useInstrumentSubscriptions';
import { FormatBTCToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { IRollingEstimate, IUserOptionStrategyPopulated, useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

interface IProps {
    rollingEstimate: IRollingEstimate | null;
    btcPriceMultiplier: number;
    isLoading: boolean;
    isLoadingEstimate: boolean;
    refreshEstimate: () => void;
    openRollDialog: () => void;
    source?: UserIntegrationTypeEnum;
    strategy?: IUserOptionStrategyPopulated
}

export default function RollingEstimate({ strategy, source, rollingEstimate, btcPriceMultiplier, isLoadingEstimate, isLoading, refreshEstimate, openRollDialog }: IProps) {
  const { isLoading: isUpdating } = useUserOptionStrategiesStore();

  const { bitcoin } = useBitcoinStore();

  // WebSocket connection for real-time price updates
  const webSocket = useAuthenticatedWebSocket({
    autoConnect: true,
    autoSubscribeToBtc: true,
  });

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

  return (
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
                <Button variant="outline" size="sm" onClick={refreshEstimate} disabled={isLoading}>
                    {isLoadingEstimate ? 'Atualizando...' : 'Atualizar'}
                </Button>
                {!strategy?.isRolling && (
                    <Button
                        onClick={openRollDialog}
                        disabled={isUpdating || (rollingEstimate ? !rollingEstimate.canRoll : false)}
                        variant="outline"
                        className="flex items-center gap-2 bg-red-500/30 hover:bg-red-500/50 transition-colors"
                    >
                        <RotateCcw size={16} />
                        {isUpdating ? 'Processando...' : 'Rolar Estratégia'}
                    </Button>
                )}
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
  )
}
