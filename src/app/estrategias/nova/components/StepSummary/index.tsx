import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormatNumberToLocaleString, FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { FormatDateToLocaleString } from '@/lib/formatters/date';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { ArrowRight, Calendar, DollarSign } from 'lucide-react';
import { StrategyFormState, StrategyPair } from '../../types';

interface StepSummaryProps {
  values: StrategyFormState;
}

export default function StepSummary({ values }: StepSummaryProps) {
  const { bitcoin } = useBitcoinStore();
  const selectedType = values.selectedType;
  const strategyLabel = selectedType?.name || '—';
  const selectedPair = values.selectedPair as StrategyPair;

  const formatRollingMode = (mode?: string) => {
    return mode === 'AUTOMATIC' ? 'Automático' : mode === 'MANUAL' ? 'Manual' : '—';
  };

  const formatRollingFrequency = (frequency?: string) => {
    const frequencies = {
      DAILY: 'Diário',
      WEEKLY: 'Semanal',
      BIWEEKLY: 'Quinzenal',
      MONTHLY: 'Mensal',
    };
    return frequencies[frequency as keyof typeof frequencies] || '—';
  };

  const formatMonths = (months?: number | string) => {
    months = parseInt(months as string) || 0;
    if (!months) return '—';
    return `${months} ${months === 1 ? 'mês' : 'meses'}`;
  };

  // Helper functions for option details
  const getStrike = (option: any): number | null => {
    const strike = option?.parsed?.strike;
    if (strike === undefined || strike === null) return null;
    const numeric = typeof strike === 'string' ? Number(strike) : strike;
    return Number.isNaN(numeric) ? null : (numeric as number);
  };

  const getExpiryMs = (option: any): number | undefined => {
    return option?.parsed?.expiryTimestamp;
  };

  const getInstrumentName = (option: any): string => {
    return option?.data?.instrument_name || option?.data?.displayName || 'N/A';
  };

  const getMarketPriceUsd = (option: any): number => {
    const priceInBtc =
      (option?.parsed?.mark_price as number | undefined) ??
      (option?.parsed?.bid_price as number | undefined) ??
      (option?.parsed?.ask_price as number | undefined) ??
      0;
    return priceInBtc * (bitcoin?.btcUsd ?? 0);
  };

  const hasPairSelected = selectedPair && 'shortOption' in selectedPair && 'longOption' in selectedPair;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumo</CardTitle>
        <CardDescription>Revise todos os detalhes antes de criar a estratégia.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Estratégia */}
          <div>
            <h4 className="font-bold mb-3">Estratégia</h4>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs">Tipo</dt>
                <dd className="font-medium">{strategyLabel}</dd>
              </div>
            </dl>
          </div>
          {/* Parâmetros principais - Only show for TRAVA_HORIZONTAL */}
          {values.selectedType?.name === 'TRAVA_HORIZONTAL' && (
            <div>
              <h4 className="font-bold mb-3">Parâmetros principais</h4>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground text-xs">Vencimento máximo</dt>
                  <dd className="font-medium">{formatMonths(values.maxExpiration)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Quantidade de contratos</dt>
                  <dd className="font-medium">{values.contractQuantity || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Risco estrutural máximo</dt>
                  <dd className="font-medium">
                    {values.maxStructuralRiskUsd ? `$${values.maxStructuralRiskUsd}` : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Tipo de opção</dt>
                  <dd className="font-medium">{values.optionType || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Strike máximo da put vendida</dt>
                  <dd className="font-medium">{values.maxStrikeSoldPut || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Semanas mínimas entre vencimentos</dt>
                  <dd className="font-medium">{values.minWeeksBetweenExpirations || '—'}</dd>
                </div>
              </dl>
            </div>
          )}
          {/* Configuração de Rolling */}
          <div>
            <h4 className="font-bold mb-3">Configuração de Rolling</h4>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs">Modo</dt>
                <dd className="font-medium">{formatRollingMode(values.rolling.mode)}</dd>
              </div>
              {values.rolling.mode !== 'MANUAL' && (
                <>
                  <div>
                    <dt className="text-muted-foreground text-xs">Frequência</dt>
                    <dd className="font-medium">{formatRollingFrequency(values.rolling.frequency)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Valor USD</dt>
                    <dd className="font-medium">{values.rolling.valueUsd ? `$${values.rolling.valueUsd}` : '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Dias mínimos antes do vencimento</dt>
                    <dd className="font-medium">{values.rolling.minDaysBeforeExpiration || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Rolling parcial</dt>
                    <dd className="font-medium">{values.rolling.isPartial ? 'Sim' : 'Não'}</dd>
                  </div>
                  {values.rolling.isPartial && values.rolling.partialPercentage && (
                    <div>
                      <dt className="text-muted-foreground text-xs">Percentual parcial</dt>
                      <dd className="font-medium">{values.rolling.partialPercentage}%</dd>
                    </div>
                  )}
                </>
              )}
              <div>
                <dt className="text-muted-foreground text-xs">Enviar mensagem</dt>
                <dd className="font-medium">{values.rolling.sendMessage ? 'Sim' : 'Não'}</dd>
              </div>
            </dl>
          </div>
          {/* Par de Opções Selecionado */}
          <div>
            <h4 className="font-bold mb-3">Par de Opções Selecionado</h4>

            {!hasPairSelected ? (
              <div className="text-center py-6 text-muted-foreground">
                <p>Nenhum par de opções selecionado</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Strategy Cost */}
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium">Custo de Montagem</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs uppercase tracking-wide">
                          {selectedPair.optionType || '—'}
                        </Badge>
                        <span
                          className={`inline-flex items-center gap-1 text-lg font-bold rounded-md px-3 py-1 ${
                            selectedPair.cost && selectedPair.cost > 0
                              ? 'text-green-500 bg-green-500/10'
                              : 'text-red-500 bg-red-500/10'
                          }`}
                        >
                          {FormatPriceToUsdCurrencyString(Math.abs(selectedPair.cost ?? 0) * (bitcoin?.btcUsd ?? 0))}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Prazo: {FormatDateToLocaleString(getExpiryMs(selectedPair.shortOption))}</span>
                      <ArrowRight className="h-4 w-4" />
                      <span>{FormatDateToLocaleString(getExpiryMs(selectedPair.longOption))}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Options Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Short Option */}
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">
                        Short Option (
                        {(selectedPair.shortOption.parsed?.optionType || '').toString().toUpperCase() || '—'})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <dl className="space-y-2 text-sm">
                        <div>
                          <dt className="text-muted-foreground">Instrumento</dt>
                          <dd className="font-medium">{getInstrumentName(selectedPair.shortOption)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Strike</dt>
                          <dd className="font-medium">
                            ${FormatNumberToLocaleString(getStrike(selectedPair.shortOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Vencimento</dt>
                          <dd className="font-medium">
                            {FormatDateToLocaleString(getExpiryMs(selectedPair.shortOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço de Mercado</dt>
                          <dd className="font-medium">
                            {FormatPriceToUsdCurrencyString(getMarketPriceUsd(selectedPair.shortOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Fonte</dt>
                          <dd className="font-medium">
                            {(selectedPair.shortOption.source || '').toString().toUpperCase()}
                          </dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>

                  {/* Long Option */}
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">
                        Long Option (
                        {(selectedPair.longOption.parsed?.optionType || '').toString().toUpperCase() || '—'})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <dl className="space-y-2 text-sm">
                        <div>
                          <dt className="text-muted-foreground">Instrumento</dt>
                          <dd className="font-medium">{getInstrumentName(selectedPair.longOption)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Strike</dt>
                          <dd className="font-medium">
                            ${FormatNumberToLocaleString(getStrike(selectedPair.longOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Vencimento</dt>
                          <dd className="font-medium">
                            {FormatDateToLocaleString(getExpiryMs(selectedPair.longOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço de Mercado</dt>
                          <dd className="font-medium">
                            {FormatPriceToUsdCurrencyString(getMarketPriceUsd(selectedPair.longOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Fonte</dt>
                          <dd className="font-medium">
                            {(selectedPair.longOption.source || '').toString().toUpperCase()}
                          </dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                </div>

                {/* Risk/Reward Information (if available) */}
                {selectedPair.riskReward && (
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Análise de Risco/Retorno</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        {selectedPair.riskReward.maxProfit !== undefined && (
                          <div>
                            <dt className="text-muted-foreground">Lucro Máximo</dt>
                            <dd className="font-medium text-green-600">
                              {FormatPriceToUsdCurrencyString(
                                selectedPair.riskReward.maxProfit * (bitcoin?.btcUsd ?? 0),
                              )}
                            </dd>
                          </div>
                        )}
                        {selectedPair.riskReward.maxLoss !== undefined && (
                          <div>
                            <dt className="text-muted-foreground">Perda Máxima</dt>
                            <dd className="font-medium text-red-600">
                              {FormatPriceToUsdCurrencyString(
                                Math.abs(selectedPair.riskReward.maxLoss) * (bitcoin?.btcUsd ?? 0),
                              )}
                            </dd>
                          </div>
                        )}
                        {selectedPair.riskReward.netDebit !== undefined && (
                          <div>
                            <dt className="text-muted-foreground">Débito Líquido</dt>
                            <dd className="font-medium">
                              {FormatPriceToUsdCurrencyString(
                                selectedPair.riskReward.netDebit * (bitcoin?.btcUsd ?? 0),
                              )}
                            </dd>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
