import { StrategyFormState, StrategyPair } from '@/app/estrategias/nova/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormatNumberToLocaleString, FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { FormatDateToLocaleString } from '@/lib/formatters/date';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { ArrowRight, Calendar, Check, DollarSign, Shield } from 'lucide-react';
import React from 'react';

interface StepOptionsProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
  goNext: () => void;
  goPrev: () => void;
}

// Note: StrategyPair interface is now imported from types.ts

export default function OptionSelect({ values, onChange }: StepOptionsProps) {
  const { getOptionsByStrategyType, isLoading } = useUserOptionStrategiesStore();
  const { bitcoin } = useBitcoinStore();
  const [selectedOptionPair, setSelectedOptionPair] = React.useState<StrategyPair | null>(null);
  const [selectedIntegrationId] = React.useState<string>(values?.selectedIntegrationId || 'ALL');
  const [optionsData, setOptionsData] = React.useState<StrategyPair[]>([]);

  // Fetch options data when strategy type and parameters are available
  React.useEffect(() => {
    const fetchOptions = async () => {
      if (!values.selectedType?._id) return;

      // Build strategy data from form values
      const optionStrategyData = {
        maxExpiration: values.maxExpiration ? parseInt(values.maxExpiration) : undefined,
        contractQuantity: values.contractQuantity ? parseFloat(values.contractQuantity) : undefined,
        maxStructuralRiskUsd: values.maxStructuralRiskUsd ? parseFloat(values.maxStructuralRiskUsd) : undefined,
        optionType: values.optionType,
        maxStrikeSoldPut: values.maxStrikeSoldPut ? parseFloat(values.maxStrikeSoldPut) : undefined,
        minWeeksBetweenExpirations: values.minWeeksBetweenExpirations
          ? parseInt(values.minWeeksBetweenExpirations)
          : undefined,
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

  // Helpers to get unified fields - using any since the types are complex and come from API
  const getStrike = (opt: any): number | null => {
    const strike = opt?.parsed?.strike;
    if (strike === undefined || strike === null) return null;
    const numeric = typeof strike === 'string' ? Number(strike) : strike;
    return Number.isNaN(numeric) ? null : (numeric as number);
  };

  const getExpiryMs = (opt: any): number | undefined => {
    // API provides ms in parsed.expiryTimestamp
    return opt?.parsed?.expiryTimestamp;
  };

  const getMarketPriceUsd = (opt: any): number => {
    const priceInBtc =
      (opt?.parsed?.mark_price as number | undefined) ??
      (opt?.parsed?.bid_price as number | undefined) ??
      (opt?.parsed?.ask_price as number | undefined) ??
      0;
    return priceInBtc * (bitcoin?.btcUsd ?? 0);
  };

  const getInstrumentName = (opt: any): string => {
    return opt?.data?.instrument_name || opt?.data?.displayName || 'N/A';
  };

  const handleOptionPairSelect = (pair: StrategyPair) => {
    setSelectedOptionPair(pair);

    // Update selectedOptions in flat structure
    onChange({
      selectedPair: pair,
    });
  };

  const optionPairs = React.useMemo(() => {
    if (!optionsData || optionsData.length === 0) return [] as (StrategyPair & { pairId: string })[];
    return optionsData.slice(0, 10).map((p) => ({ ...p, pairId: `${p.shortOption._id}-${p.longOption._id}` }));
  }, [optionsData]);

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
                            <span>{FormatDateToLocaleString(getExpiryMs(pair.shortOption))}</span>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                            <span>{FormatDateToLocaleString(getExpiryMs(pair.longOption))}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap flex-col gap-1">
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <DollarSign className="h-3 w-3" /> Custo de montagem
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground justify-center">
                            <span
                              className={`inline-flex items-center gap-1 text-sm font-medium rounded-md px-2 py-1 ${
                                pair.cost && pair.cost > 0
                                  ? 'text-green-500 bg-green-500/10'
                                  : 'text-red-500 bg-red-500/10'
                              }`}
                            >
                              {FormatPriceToUsdCurrencyString(Math.abs(pair.cost ?? 0) * (bitcoin?.btcUsd ?? 0))}
                            </span>
                          </span>
                        </div>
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
                            {FormatPriceToUsdCurrencyString(Math.abs(pair.cost ?? 0) * (bitcoin?.btcUsd ?? 0))}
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
                          <div className="font-medium">${FormatNumberToLocaleString(getStrike(pair.shortOption))}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Vencimento</div>
                          <div className="font-medium">{FormatDateToLocaleString(getExpiryMs(pair.shortOption))}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Preço de Mercado</div>
                          <div className="font-medium">
                            {FormatPriceToUsdCurrencyString(getMarketPriceUsd(pair.shortOption))}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Fonte</div>
                          <div className="font-medium">{(pair.shortOption.source || '').toString().toUpperCase()}</div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">{getInstrumentName(pair.shortOption)}</div>
                    </div>

                    {/* Option 2 */}
                    <div className="border rounded-lg p-3 bg-muted/30">
                      <div className="text-xs text-muted-foreground mb-2">
                        Long Option ({(pair.longOption.parsed?.optionType || '').toString().toUpperCase() || '—'})
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <div className="text-xs text-muted-foreground">Strike ($)</div>
                          <div className="font-medium">${FormatNumberToLocaleString(getStrike(pair.longOption))}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Vencimento</div>
                          <div className="font-medium">{FormatDateToLocaleString(getExpiryMs(pair.longOption))}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Preço de Mercado</div>
                          <div className="font-medium">
                            {FormatPriceToUsdCurrencyString(getMarketPriceUsd(pair.longOption))}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Fonte</div>
                          <div className="font-medium">{(pair.longOption.source || '').toString().toUpperCase()}</div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">{getInstrumentName(pair.longOption)}</div>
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
                      <p className="font-medium">{getInstrumentName(selectedOptionPair.shortOption)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Strike:</span>
                      <p className="font-medium">
                        ${FormatNumberToLocaleString(getStrike(selectedOptionPair.shortOption))}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Mercado:</span>
                      <p className="font-medium">
                        {FormatPriceToUsdCurrencyString(getMarketPriceUsd(selectedOptionPair.shortOption))}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vencimento:</span>
                      <p className="font-medium">
                        {FormatDateToLocaleString(getExpiryMs(selectedOptionPair.shortOption))}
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
                      <p className="font-medium">{getInstrumentName(selectedOptionPair.longOption)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Strike:</span>
                      <p className="font-medium">
                        ${FormatNumberToLocaleString(getStrike(selectedOptionPair.longOption))}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço de Mercado:</span>
                      <p className="font-medium">
                        {FormatPriceToUsdCurrencyString(getMarketPriceUsd(selectedOptionPair.longOption))}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vencimento:</span>
                      <p className="font-medium">
                        {FormatDateToLocaleString(getExpiryMs(selectedOptionPair.longOption))}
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
                    <span>{FormatDateToLocaleString(getExpiryMs(selectedOptionPair.shortOption))}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span>{FormatDateToLocaleString(getExpiryMs(selectedOptionPair.longOption))}</span>
                  </div>
                  <div className="ml-auto flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <DollarSign className="h-3 w-3" /> Custo de montagem
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground justify-center">
                      <span
                        className={`inline-flex items-center gap-1 text-sm font-medium rounded-md px-2 py-1 ${
                          selectedOptionPair.cost && selectedOptionPair.cost > 0
                            ? 'text-green-500 bg-green-500/10'
                            : 'text-red-500 bg-red-500/10'
                        }`}
                      >
                        {FormatPriceToUsdCurrencyString(
                          Math.abs(selectedOptionPair.cost ?? 0) * (bitcoin?.btcUsd ?? 0),
                        )}
                      </span>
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
