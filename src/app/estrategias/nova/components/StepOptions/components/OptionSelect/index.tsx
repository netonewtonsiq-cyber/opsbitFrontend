import { StrategyFormState, StrategyPair } from '@/app/estrategias/nova/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PriceDisplay } from '@/components/ui/price-display';
import { useAuthenticatedWebSocket } from '@/hooks/useAuthenticatedWebSocket';
import { useCostChangeAnimation } from '@/hooks/useCostChangeAnimation';
import { useInstrumentSubscriptions } from '@/hooks/useInstrumentSubscriptions';
import {
  FormatNumberToLocaleString,
  FormatPriceToUsdCurrencyString,
  parseBrazilianCurrencyToNumber,
} from '@/lib/formatters/currency';
import { FormatDateToLocaleString } from '@/lib/formatters/date';
import OptionsHelpers from '@/lib/formatters/options';
import { getInstrumentNamesFromPairs } from '@/lib/utils/instrumentHelpers';
import { getOptionPrice, hasRealTimePrice } from '@/lib/utils/priceHelpers';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { IInsurance } from '@/types/Insurances';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import { ArrowRight, Calendar, Check, DollarSign, Shield } from 'lucide-react';
import React from 'react';

interface StepOptionsProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

// Note: StrategyPair interface is now imported from types.ts

// Type for option object that's compatible with OptionsHelpers
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OptionData = any;

export default function OptionSelect({ values, onChange }: StepOptionsProps) {
  const { getOptionsByStrategyType, isLoading } = useUserOptionStrategiesStore();
  const { bitcoin } = useBitcoinStore();
  const [selectedOptionPair, setSelectedOptionPair] = React.useState<StrategyPair | null>(null);
  const [selectedIntegrationId] = React.useState<string>(values?.selectedIntegrationId || 'ALL');
  const [optionsData, setOptionsData] = React.useState<StrategyPair[]>([]);

  const optionPairs = React.useMemo(() => {
    if (!optionsData || optionsData.length === 0) return [] as (StrategyPair & { pairId: string })[];
    return optionsData.slice(0, 10).map((p) => ({ ...p, pairId: `${p.shortOption._id}-${p.longOption._id}` }));
  }, [optionsData]);

  const source = optionPairs.length > 0
    ? (optionPairs[0].shortOption?.source || optionPairs[0].longOption?.source || UserIntegrationTypeEnum.deribit)
    : UserIntegrationTypeEnum.deribit;

  const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
    ? (bitcoin?.btcUsd ?? 0)
    : 1;

  // WebSocket connection for real-time price updates
  const webSocket = useAuthenticatedWebSocket({
    autoConnect: true,
    autoSubscribeToBtc: false, // We don't need BTC price here
  });

  // Get instrument names from option pairs
  const instrumentNames = React.useMemo(() => {
    return getInstrumentNamesFromPairs(optionsData);
  }, [optionsData]);

  // Use the instrument subscriptions hook
  const { instrumentPrices } = useInstrumentSubscriptions({
    webSocket: webSocket.webSocket,
    instrumentNames,
    autoSubscribe: true,
  });

  // Fetch options data when strategy type and parameters are available
  React.useEffect(() => {
    const fetchOptions = async () => {
      if (!values.selectedType?._id) return;

      // Build strategy data from form values
      const optionStrategyData = {
        maxExpiration: values.maxExpiration ? parseInt(values.maxExpiration) : undefined,
        contractQuantity: values.contractQuantity ? Number(values.contractQuantity) : undefined,
        maxStructuralRiskUsd: values.maxStructuralRiskUsd
          ? Number(parseBrazilianCurrencyToNumber(values.maxStructuralRiskUsd))
          : undefined,
        optionType: values.optionType,
        maxStrikeSoldPut: values.maxStrikeSoldPut
          ? Number(parseBrazilianCurrencyToNumber(values.maxStrikeSoldPut))
          : undefined,
        minWeeksBetweenExpirations: values.minWeeksBetweenExpirations
          ? parseInt(values.minWeeksBetweenExpirations)
          : undefined,
        onlyCurrentStrike: !!values?.onlyCurrentStrike,
      };

      try {
        const options = await getOptionsByStrategyType({
          optionStrategyTypeId: values.selectedType._id,
          userIntegrationId: selectedIntegrationId !== 'ALL' ? selectedIntegrationId.toLowerCase() : undefined,
          optionStrategyData,
        });

        if (options && Array.isArray(options)) {
          setOptionsData(options as StrategyPair[]);
        } else {
          setOptionsData([]);
        }
      } catch (error) {
        console.error('Error fetching options:', error);
        setOptionsData([]);
      }
    };

    fetchOptions();
  }, [
    values.selectedType?._id,
    values.maxExpiration,
    values.contractQuantity,
    values.maxStructuralRiskUsd,
    values.optionType,
    values.maxStrikeSoldPut,
    values.minWeeksBetweenExpirations,
    values.selectedIntegrationId,
    selectedIntegrationId,
    getOptionsByStrategyType,
  ]);

  // Helper functions to get real-time prices using the helper utilities
  const getInstrumentPrice = React.useCallback(
    (option: OptionData, priceType: 'market' | 'bid' | 'ask' | 'current' = 'market'): number => {
      const btcPrice = source === UserIntegrationTypeEnum.bybit ? 1 : bitcoin?.btcUsd ?? 0;
      return getOptionPrice(option, instrumentPrices, btcPrice, priceType);
    },
    [instrumentPrices, bitcoin?.btcUsd, source],
  );

  const isRealTimePrice = React.useCallback(
    (option: OptionData): boolean => {
      return hasRealTimePrice(option, instrumentPrices);
    },
    [instrumentPrices],
  );

  // Helper component for animated price display
  const AnimatedPrice = React.useCallback(
    ({
      option,
      priceType,
      label,
    }: {
      option: OptionData;
      priceType: 'market' | 'bid' | 'ask' | 'current';
      label: string;
    }) => {
      const instrumentName = OptionsHelpers.getInstrumentName(option);
      const instrumentPrice = instrumentPrices.get(instrumentName);
      const price = getInstrumentPrice(option, priceType);

      return (
        <div>
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            {label}
            {isRealTimePrice(option) && (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Preço em tempo real" />
            )}
          </div>
          <div className="font-medium">
            <PriceDisplay
              price={price}
              instrumentPrice={instrumentPrice}
              formatPrice={(p) => FormatPriceToUsdCurrencyString(p)}
              showRealTimeIndicator={false}
              animationDuration={250}
              className="px-0 py-0"
            />
          </div>
        </div>
      );
    },
    [instrumentPrices, getInstrumentPrice, isRealTimePrice],
  );

  // Helper component for animated cost display
  const AnimatedCost = ({ cost, isPositive }: { cost: number; isPositive: boolean }) => {
    const { animationState } = useCostChangeAnimation(cost, 800);

    return (
      <span
        className={`inline-flex items-center gap-1 text-sm font-medium rounded-md px-2 py-1 ${
          isPositive ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10'
        } ${animationState.animationClass}`}
      >
        {FormatPriceToUsdCurrencyString(Math.abs(cost))}
        {animationState.isAnimating && <span className="ml-1 text-xs opacity-75">✨</span>}
      </span>
    );
  };

  const handleOptionPairSelect = (pair: StrategyPair) => {
    setSelectedOptionPair(pair);

    // Update selectedOptions in flat structure
    onChange({
      selectedPair: pair,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Pares de Opções Recomendados
          </CardTitle>
          <CardDescription>
            Selecionamos os melhores pares de opções baseados nos parâmetros da sua estratégia.
          </CardDescription>
        </CardHeader>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">Carregando pares de opções recomendados...</div>
            </div>
          </CardContent>
        </Card>
      ) : optionPairs.length === 0 ? (
        <Card>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">Nenhum par de opções disponível no momento.</div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2 p-2">
          {optionPairs.map((pair) => {
            const isSelected =
              selectedOptionPair &&
              `${selectedOptionPair.shortOption._id}-${selectedOptionPair.longOption._id}` === pair.pairId;
            const isBest = false;

            return (
              <Card
                key={pair.pairId}
                className={`h-full relative cursor-pointer transition-all ${
                  isSelected ? 'border-primary bg-primary/5' : 'hover:border-primary/50'
                } ${isBest ? 'border-green-500' : ''}`}
                onClick={() => handleOptionPairSelect(pair)}
              >
                {/* {isBest && (
                      <Badge variant="secondary" className="absolute right-3 top-3 bg-primary/30 text-primary">
                        <CrownIcon className="w-3 h-3" /> Good Pair
                      </Badge>
                    )} */}

                <CardContent className="p-4 pt-0">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between">
                        <div className="flex flex-wrap flex-col gap-1">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <div className="flex flex-wrap flex-col gap-1 text-xs text-muted-foreground">
                              Prazo da estratégia:
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <span>
                              {FormatDateToLocaleString(OptionsHelpers.getExpiryMs(pair?.shortOption as IInsurance))}
                            </span>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {FormatDateToLocaleString(OptionsHelpers.getExpiryMs(pair?.longOption as IInsurance))}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap flex-col gap-1">
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <DollarSign className="h-3 w-3" /> Custo de montagem
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground justify-center">
                            <AnimatedCost
                              cost={(pair.cost ?? 0) * btcPriceMultiplier * (Number(values?.contractQuantity) || 0)}
                              isPositive={pair.cost != null && pair.cost > 0}
                            />
                          </span>
                        </div>
                        {pair.numberOfRolls !== undefined && (
                          <div className="flex flex-wrap flex-row gap-1 w-full justify-between">
                            <div className="flex items-center gap-1">
                              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                N.º de Rolagens:
                              </span>
                              <span className="text-xs font-medium">{pair.numberOfRolls}</span>
                            </div>
                          </div>
                        )}
                        {/* <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                          {pair.optionType || '—'}
                        </Badge> */}
                      </div>

                      {/* <div className="flex flex-wrap flex-col gap-1 ">
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <DollarSign className="h-3 w-3" /> Custo:
                          <span
                            className={`inline-flex items-center gap-1 text-sm font-medium rounded-md px-2 py-1 ${
                              pair.cost && pair.cost > 0
                                ? 'text-green-500 bg-green-500/10'
                                : 'text-red-500 bg-red-500/10'
                            }`}
                          >
                            {FormatPriceToUsdCurrencyString(Math.abs(pair.cost ?? 0) * btcPriceMultiplier)}
                          </span>
                        </span>
                      </div> */}
                    </div>

                    {/* Option 1 */}
                    <div className="border rounded-lg p-3 bg-muted/30">
                      <div className="text-xs text-muted-foreground mb-2">
                        Short Option ({(pair.shortOption.parsed?.optionType || '').toString().toUpperCase() || '—'})
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <div className="text-xs text-muted-foreground">Strike ($)</div>
                          <div className="font-medium">
                            ${FormatNumberToLocaleString(OptionsHelpers.getStrike(pair.shortOption as IInsurance))}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Vencimento</div>
                          <div className="font-medium">
                            {FormatDateToLocaleString(OptionsHelpers.getExpiryMs(pair.shortOption as IInsurance))}
                          </div>
                        </div>
                        <AnimatedPrice option={pair.shortOption} priceType="market" label="Preço de Mercado" />
                        <AnimatedPrice option={pair.shortOption} priceType="bid" label="Preço de Compra" />
                        <AnimatedPrice option={pair.shortOption} priceType="ask" label="Preço de Venda" />
                        <div>
                          <div className="text-xs text-muted-foreground">Fonte</div>
                          <div className="font-medium">{(pair.shortOption.source || '').toString().toUpperCase()}</div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">
                        {OptionsHelpers.getInstrumentName(pair.shortOption as IInsurance)}
                      </div>
                    </div>

                    {/* Option 2 */}
                    <div className="border rounded-lg p-3 bg-muted/30">
                      <div className="text-xs text-muted-foreground mb-2">
                        Long Option ({(pair.longOption.parsed?.optionType || '').toString().toUpperCase() || '—'})
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <div className="text-xs text-muted-foreground">Strike ($)</div>
                          <div className="font-medium">
                            ${FormatNumberToLocaleString(OptionsHelpers.getStrike(pair.longOption as IInsurance))}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Vencimento</div>
                          <div className="font-medium">
                            {FormatDateToLocaleString(OptionsHelpers.getExpiryMs(pair.longOption as IInsurance))}
                          </div>
                        </div>
                        <AnimatedPrice
                          option={pair.longOption as IInsurance}
                          priceType="market"
                          label="Preço de Mercado"
                        />
                        <AnimatedPrice option={pair.longOption as IInsurance} priceType="bid" label="Preço de Compra" />
                        <AnimatedPrice option={pair.longOption as IInsurance} priceType="ask" label="Preço de Venda" />
                        <div>
                          <div className="text-xs text-muted-foreground">Fonte</div>
                          <div className="font-medium">{(pair.longOption.source || '').toString().toUpperCase()}</div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">
                        {OptionsHelpers.getInstrumentName(pair.longOption as IInsurance)}
                      </div>
                    </div>

                    {/* Selection Button */}
                    <Button
                      variant={isSelected ? 'default' : 'outline'}
                      className={`w-full ${
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'hover:bg-background hover:border-primary hover:text-primary'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          Par Selecionado
                        </>
                      ) : (
                        <>
                          <Shield className="w-4 h-4 mr-2" />
                          Selecionar Par
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {selectedOptionPair && (
        <Card>
          <CardHeader>
            <CardTitle>Par de Opções Selecionado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Option 1 Details */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">
                    Short Option (
                    {(selectedOptionPair.shortOption.parsed?.optionType || '').toString().toUpperCase() || '—'})
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Instrumento:</span>
                      <p className="font-medium">
                        {OptionsHelpers.getInstrumentName(selectedOptionPair.shortOption as IInsurance)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Strike:</span>
                      <p className="font-medium">
                        $
                        {FormatNumberToLocaleString(
                          OptionsHelpers.getStrike(selectedOptionPair.shortOption as IInsurance),
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Mercado:</span>
                      <p className="font-medium">
                        <PriceDisplay
                          price={getInstrumentPrice(selectedOptionPair.shortOption, 'market')}
                          instrumentPrice={instrumentPrices.get(
                            OptionsHelpers.getInstrumentName(selectedOptionPair.shortOption as IInsurance),
                          )}
                          formatPrice={(p) => FormatPriceToUsdCurrencyString(p)}
                          showRealTimeIndicator={true}
                          animationDuration={1500}
                          className="px-0 py-0"
                        />
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Compra:</span>
                      <p className="font-medium">
                        <PriceDisplay
                          price={getInstrumentPrice(selectedOptionPair.shortOption, 'bid')}
                          instrumentPrice={instrumentPrices.get(
                            OptionsHelpers.getInstrumentName(selectedOptionPair.shortOption as IInsurance),
                          )}
                          formatPrice={(p) => FormatPriceToUsdCurrencyString(p)}
                          showRealTimeIndicator={true}
                          animationDuration={1500}
                          className="px-0 py-0"
                        />
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Venda:</span>
                      <p className="font-medium">
                        <PriceDisplay
                          price={getInstrumentPrice(selectedOptionPair.shortOption, 'ask')}
                          instrumentPrice={instrumentPrices.get(
                            OptionsHelpers.getInstrumentName(selectedOptionPair.shortOption as IInsurance),
                          )}
                          formatPrice={(p) => FormatPriceToUsdCurrencyString(p)}
                          showRealTimeIndicator={true}
                          animationDuration={1500}
                          className="px-0 py-0"
                        />
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vencimento:</span>
                      <p className="font-medium">
                        {FormatDateToLocaleString(
                          OptionsHelpers.getExpiryMs(selectedOptionPair.shortOption as IInsurance),
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Option 2 Details */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">
                    Long Option (
                    {(selectedOptionPair.longOption.parsed?.optionType || '').toString().toUpperCase() || '—'})
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Instrumento:</span>
                      <p className="font-medium">
                        {OptionsHelpers.getInstrumentName(selectedOptionPair.longOption as IInsurance)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Strike:</span>
                      <p className="font-medium">
                        $
                        {FormatNumberToLocaleString(
                          OptionsHelpers.getStrike(selectedOptionPair.longOption as IInsurance),
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Mercado:</span>
                      <p className="font-medium">
                        <PriceDisplay
                          price={getInstrumentPrice(selectedOptionPair.longOption, 'market')}
                          instrumentPrice={instrumentPrices.get(
                            OptionsHelpers.getInstrumentName(selectedOptionPair.longOption as IInsurance),
                          )}
                          formatPrice={(p) => FormatPriceToUsdCurrencyString(p)}
                          showRealTimeIndicator={true}
                          animationDuration={1500}
                          className="px-0 py-0"
                        />
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Compra:</span>
                      <p className="font-medium">
                        <PriceDisplay
                          price={getInstrumentPrice(selectedOptionPair.longOption, 'bid')}
                          instrumentPrice={instrumentPrices.get(
                            OptionsHelpers.getInstrumentName(selectedOptionPair.longOption as IInsurance),
                          )}
                          formatPrice={(p) => FormatPriceToUsdCurrencyString(p)}
                          showRealTimeIndicator={true}
                          animationDuration={1500}
                          className="px-0 py-0"
                        />
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Venda:</span>
                      <p className="font-medium">
                        <PriceDisplay
                          price={getInstrumentPrice(selectedOptionPair.longOption as IInsurance, 'ask')}
                          instrumentPrice={instrumentPrices.get(
                            OptionsHelpers.getInstrumentName(selectedOptionPair.longOption as IInsurance),
                          )}
                          formatPrice={(p) => FormatPriceToUsdCurrencyString(p)}
                          showRealTimeIndicator={true}
                          animationDuration={1500}
                          className="px-0 py-0"
                        />
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vencimento:</span>
                      <p className="font-medium">
                        {FormatDateToLocaleString(
                          OptionsHelpers.getExpiryMs(selectedOptionPair.longOption as IInsurance),
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                    {selectedOptionPair.optionType || '—'}
                  </Badge>
                  <div className="inline-flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {FormatDateToLocaleString(
                        OptionsHelpers.getExpiryMs(selectedOptionPair.shortOption as IInsurance),
                      )}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {FormatDateToLocaleString(
                        OptionsHelpers.getExpiryMs(selectedOptionPair.longOption as IInsurance),
                      )}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-3">
                    {selectedOptionPair.numberOfRolls !== undefined && (
                      <div className="inline-flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">N.º de Rolagens:</span>
                        <span className="text-sm font-medium">{selectedOptionPair.numberOfRolls}</span>
                      </div>
                    )}
                    <div className="inline-flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">Tipo:</span>
                      <span className="text-sm font-medium">
                        {(selectedOptionPair.optionType || '').toString().toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="ml-auto flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <DollarSign className="h-3 w-3" /> Custo de montagem
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground justify-center">
                      <AnimatedCost
                        cost={
                          (selectedOptionPair.cost ?? 0) *
                          btcPriceMultiplier *
                          (Number(values?.contractQuantity) || 0)
                        }
                        isPositive={selectedOptionPair.cost != null && selectedOptionPair.cost > 0}
                      />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
