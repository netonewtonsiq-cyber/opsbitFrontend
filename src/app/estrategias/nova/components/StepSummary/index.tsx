import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormatNumberToLocaleString, FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { FormatDateToLocaleString } from '@/lib/formatters/date';
import OptionsHelpers from '@/lib/formatters/options';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { ArrowRight, Calendar, Check, DollarSign, Edit2, X } from 'lucide-react';
import { useState } from 'react';
import { StrategyFormState, StrategyPair } from '../../types';

interface StepSummaryProps {
  values: StrategyFormState;
}

export default function StepSummary({ values }: StepSummaryProps) {
  const { bitcoin } = useBitcoinStore();
  const selectedType = values.selectedType;
  const strategyLabel = selectedType?.name || '—';
  const selectedPair = values.selectedPair as StrategyPair;

  // State for order types
  const [shortOrderType, setShortOrderType] = useState<'market' | 'limit'>('market');
  const [longOrderType, setLongOrderType] = useState<'market' | 'limit'>('market');

  // State for custom pricing
  const [isCustomPricing, setIsCustomPricing] = useState(false);
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [customCostBtc, setCustomCostBtc] = useState<string>('');
  const originalCost = Math.abs(selectedPair.cost ?? 0);

  // Handler for short option order type change
  const handleShortOrderTypeChange = (value: 'market' | 'limit') => {
    // When custom pricing is enabled, maintain the forced configuration
    if (isCustomPricing) {
      return;
    }
    setShortOrderType(value);
    // If setting short to limit, force long to market
    if (value === 'limit') {
      setLongOrderType('market');
    }
  };

  // Handler for long option order type change
  const handleLongOrderTypeChange = (value: 'market' | 'limit') => {
    // When custom pricing is enabled, maintain the forced configuration
    if (isCustomPricing) {
      return;
    }
    setLongOrderType(value);
    // If setting long to limit, force short to market
    if (value === 'limit') {
      setShortOrderType('market');
    }
  };

  // Handler for custom pricing
  const handleEditPrice = () => {
    setIsEditingPrice(true);
    setCustomCostBtc(originalCost.toFixed(6));
  };

  const handleConfirmCustomPrice = () => {
    setIsCustomPricing(true);
    setIsEditingPrice(false);
    // When custom pricing is enabled, set short to limit by default
    setShortOrderType('limit');
    setLongOrderType('market');
  };

  const handleCancelCustomPrice = () => {
    setIsEditingPrice(false);
    setCustomCostBtc('');
  };

  const handleResetPrice = () => {
    setIsCustomPricing(false);
    setIsEditingPrice(false);
    setCustomCostBtc('');
    // Reset order types to market when going back to original pricing
    setShortOrderType('market');
    setLongOrderType('market');
  };

  // Get current cost (custom or original)
  const getCurrentCost = () => {
    if (isCustomPricing && customCostBtc) {
      return parseFloat(customCostBtc) || 0;
    }
    return originalCost;
  };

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
                        {isCustomPricing && (
                          <Badge variant="outline" className="text-xs">
                            Personalizado
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs uppercase tracking-wide">
                          {selectedPair.optionType || '—'}
                        </Badge>
                        {isEditingPrice ? (
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={customCostBtc}
                                onChange={(e) => setCustomCostBtc(e.target.value)}
                                placeholder="0.000000"
                                step="0.000001"
                                min="0"
                                className="w-32 h-8 text-sm"
                              />
                              <span className="text-xs text-muted-foreground">BTC</span>
                              <Button size="sm" onClick={handleConfirmCustomPrice} className="h-8 w-8 p-0">
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelCustomPrice}
                                className="h-8 w-8 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                            {customCostBtc && (
                              <span className="text-xs text-muted-foreground">
                                ≈{' '}
                                {FormatPriceToUsdCurrencyString(
                                  (parseFloat(customCostBtc) || 0) * (bitcoin?.btcUsd ?? 0),
                                )}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col items-end gap-1">
                              <span
                                className={`inline-flex items-center gap-1 text-lg font-bold rounded-md px-3 py-1 ${
                                  selectedPair.cost && selectedPair.cost > 0
                                    ? 'text-green-500 bg-green-500/10'
                                    : 'text-red-500 bg-red-500/10'
                                }`}
                              >
                                {FormatPriceToUsdCurrencyString(getCurrentCost() * (bitcoin?.btcUsd ?? 0))}
                              </span>
                              <span className="text-xs text-muted-foreground">{getCurrentCost().toFixed(6)} BTC</span>
                              {isCustomPricing && (
                                <span className="text-xs text-muted-foreground italic">
                                  Original: {FormatPriceToUsdCurrencyString(originalCost * (bitcoin?.btcUsd ?? 0))} (
                                  {originalCost.toFixed(6)} BTC)
                                </span>
                              )}
                            </div>
                            <Button size="sm" variant="outline" onClick={handleEditPrice} className="h-8 w-8 p-0">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            {isCustomPricing && (
                              <Button size="sm" variant="ghost" onClick={handleResetPrice} className="h-8 px-2 text-xs">
                                Reset
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Prazo: {FormatDateToLocaleString(OptionsHelpers.getExpiryMs(selectedPair.shortOption))}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                      <span>{FormatDateToLocaleString(OptionsHelpers.getExpiryMs(selectedPair.longOption))}</span>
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
                          <dd className="font-medium">{OptionsHelpers.getInstrumentName(selectedPair.shortOption)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Strike</dt>
                          <dd className="font-medium">
                            ${FormatNumberToLocaleString(OptionsHelpers.getStrike(selectedPair.shortOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Vencimento</dt>
                          <dd className="font-medium">
                            {FormatDateToLocaleString(OptionsHelpers.getExpiryMs(selectedPair.shortOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Tipo de Ordem</dt>
                          <dd className="font-medium space-y-1">
                            <Select
                              value={shortOrderType}
                              onValueChange={handleShortOrderTypeChange}
                              disabled={isCustomPricing}
                            >
                              <SelectTrigger className={`w-full ${isCustomPricing ? 'opacity-60' : ''}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="market">Mercado</SelectItem>
                                <SelectItem value="limit">Limite</SelectItem>
                              </SelectContent>
                            </Select>
                            {isCustomPricing && (
                              <span className="text-xs text-muted-foreground">Bloqueado por preço personalizado</span>
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço Mark</dt>
                          <dd className="font-medium">
                            <div className="flex items-center gap-2">
                              <span>
                                {FormatPriceToUsdCurrencyString(
                                  OptionsHelpers.getMarketPriceUsd(selectedPair.shortOption, bitcoin?.btcUsd ?? 0),
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {(selectedPair.shortOption.parsed?.mark_price ?? 0).toFixed(6)} BTC
                              </span>
                            </div>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço Ask</dt>
                          <dd className="font-medium">
                            <div className="flex items-center gap-2">
                              <span>
                                {FormatPriceToUsdCurrencyString(
                                  OptionsHelpers.getAskPriceUsd(selectedPair.shortOption, bitcoin?.btcUsd ?? 0),
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {(selectedPair.shortOption.parsed?.ask_price ?? 0).toFixed(6)} BTC
                              </span>
                            </div>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço Bid</dt>
                          <dd className="font-medium">
                            <div className="flex items-center gap-2">
                              <span>
                                {FormatPriceToUsdCurrencyString(
                                  OptionsHelpers.getBidPriceUsd(selectedPair.shortOption, bitcoin?.btcUsd ?? 0),
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {(selectedPair.shortOption.parsed?.bid_price ?? 0).toFixed(6)} BTC
                              </span>
                            </div>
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
                          <dd className="font-medium">{OptionsHelpers.getInstrumentName(selectedPair.longOption)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Strike</dt>
                          <dd className="font-medium">
                            ${FormatNumberToLocaleString(OptionsHelpers.getStrike(selectedPair.longOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Vencimento</dt>
                          <dd className="font-medium">
                            {FormatDateToLocaleString(OptionsHelpers.getExpiryMs(selectedPair.longOption))}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Tipo de Ordem</dt>
                          <dd className="font-medium space-y-1">
                            <Select
                              value={longOrderType}
                              onValueChange={handleLongOrderTypeChange}
                              disabled={isCustomPricing}
                            >
                              <SelectTrigger className={`w-full ${isCustomPricing ? 'opacity-60' : ''}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="market">Mercado</SelectItem>
                                <SelectItem value="limit">Limite</SelectItem>
                              </SelectContent>
                            </Select>
                            {isCustomPricing && (
                              <span className="text-xs text-muted-foreground">Bloqueado por preço personalizado</span>
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço Mark</dt>
                          <dd className="font-medium">
                            <div className="flex items-center gap-2">
                              <span>
                                {FormatPriceToUsdCurrencyString(
                                  OptionsHelpers.getMarketPriceUsd(selectedPair.longOption, bitcoin?.btcUsd ?? 0),
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {(selectedPair.longOption.parsed?.mark_price ?? 0).toFixed(6)} BTC
                              </span>
                            </div>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço Ask</dt>
                          <dd className="font-medium">
                            <div className="flex items-center gap-2">
                              <span>
                                {FormatPriceToUsdCurrencyString(
                                  OptionsHelpers.getAskPriceUsd(selectedPair.longOption, bitcoin?.btcUsd ?? 0),
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {(selectedPair.longOption.parsed?.ask_price ?? 0).toFixed(6)} BTC
                              </span>
                            </div>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Preço Bid</dt>
                          <dd className="font-medium">
                            <div className="flex items-center gap-2">
                              <span>
                                {FormatPriceToUsdCurrencyString(
                                  OptionsHelpers.getBidPriceUsd(selectedPair.longOption, bitcoin?.btcUsd ?? 0),
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {(selectedPair.longOption.parsed?.bid_price ?? 0).toFixed(6)} BTC
                              </span>
                            </div>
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
