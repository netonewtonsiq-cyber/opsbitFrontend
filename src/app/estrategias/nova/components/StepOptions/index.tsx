import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useInsurancesStore } from '@/store/insurances.store';
import { useIntegrationTypesStore } from '@/store/integrationTypes.store';
import { useUserIntegrationsStore } from '@/store/userIntegrations.store';
import { IBestInsuranceItem, IBestInsurancesGroup } from '@/types/Insurances';
import { IIntegrationTypes, IntegrationTypesEnum } from '@/types/IntegrationTypes';
import { IUserIntegrations } from '@/types/UserIntegrations';
import { Check, ChevronLeftIcon, ChevronRightIcon, Plus, Settings, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { StrategyFormState } from '../../types';

interface StepOptionsProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
  goNext: () => void;
  goPrev: () => void;
}

interface OptionPair {
  option1: IBestInsuranceItem;
  option2: IBestInsuranceItem;
  expiryDate: string;
  expiryRaw: string;
}

export default function StepOptions({ values, onChange, goNext, goPrev }: StepOptionsProps) {
  const router = useRouter();
  const { bestInsurances, isLoading, getBestInsurances } = useInsurancesStore();
  const { get: getBitcoin } = useBitcoinStore();
  const { userIntegrations, get: getUserIntegrations } = useUserIntegrationsStore();
  const { integrationTypes, get: getIntegrationTypes } = useIntegrationTypesStore();
  const [selectedOptionPair, setSelectedOptionPair] = React.useState<OptionPair | null>(null);
  const [selectedIntegrationSource, setSelectedIntegrationSource] = React.useState<string>('ALL');

  React.useEffect(() => {
    if (!bestInsurances || bestInsurances.length === 0) {
      getBestInsurances?.({ protectionPercent: 100 });
    }
  }, [bestInsurances, getBestInsurances]);

  React.useEffect(() => {
    getBitcoin();
  }, [getBitcoin]);

  React.useEffect(() => {
    getUserIntegrations();
    getIntegrationTypes();
  }, [getUserIntegrations, getIntegrationTypes]);

  // Create pairs of options from the best insurances data
  const createOptionPairs = React.useCallback((): OptionPair[] => {
    if (!bestInsurances || bestInsurances.length === 0) return [];

    const pairs: OptionPair[] = [];

    bestInsurances.forEach((group: IBestInsurancesGroup) => {
      if (group.items && group.items.length >= 2) {
        // Filter items by selected integration source if not 'ALL'
        let filteredItems = group.items;
        if (selectedIntegrationSource !== 'ALL') {
          filteredItems = group.items.filter((item) => item.insurance.source === selectedIntegrationSource);
        }

        if (filteredItems.length >= 2) {
          // Create pairs from filtered items - take first two items as a pair
          const option1 = filteredItems[0];
          const option2 = filteredItems[1];

          pairs.push({
            option1,
            option2,
            expiryDate: group.expiryDate || '',
            expiryRaw: group.expiryRaw || '',
          });
        }
      }
    });

    return pairs.slice(0, 3); // Show max 3 pairs
  }, [bestInsurances, selectedIntegrationSource]);

  const handleOptionPairSelect = (pair: OptionPair) => {
    setSelectedOptionPair(pair);

    // Update selectedOptions in flat structure
    onChange({
      selectedOptions: {
        ...values.selectedOptions,
        shortOptionId: pair.option1.insurance._id || null,
        longOptionId: pair.option2.insurance._id || null,
      },
    });
  };

  const handleIntegrationSelect = (integrationId: string) => {
    const selectedIntegration = userIntegrations.find((ui) => ui._id === integrationId);
    const integrationType = integrationTypes.find((it) => it._id === selectedIntegration?.integrationId);

    const integrationSource = integrationType?.slug
      ? IntegrationTypesEnum[integrationType.slug.toUpperCase() as keyof typeof IntegrationTypesEnum] || 'ALL'
      : 'ALL';

    setSelectedIntegrationSource(integrationSource);
    setSelectedOptionPair(null); // Reset selected pair when integration changes

    // Update selectedIntegrationId in flat structure
    onChange({
      selectedOptions: {
        ...values.selectedOptions,
        selectedIntegrationId: integrationId === 'ALL' ? null : integrationId,
        shortOptionId: null, // Reset option selection when integration changes
        longOptionId: null,
      },
    });
  };

  const formatPrice = (price?: number) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price);
  };

  const formatNumber = (value?: number | null) => {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('pt-BR');
    } catch {
      return dateStr;
    }
  };

  const optionPairs = React.useMemo(() => createOptionPairs(), [createOptionPairs]);

  const handleGoToIntegrations = () => {
    router.push('/integracoes');
  };

  return (
    <div className="space-y-6">
      {/* Integration Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Selecionar Integração API
          </CardTitle>
          <CardDescription>
            Escolha uma integração para filtrar as opções disponíveis ou mantenha &quot;Todas&quot; para ver todas as
            opções.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {userIntegrations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center gap-4">
              <div className="p-3 rounded-full bg-muted">
                <Settings className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Nenhuma integração configurada</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Você precisa configurar pelo menos uma integração com uma exchange para selecionar opções.
                </p>
                <Button onClick={handleGoToIntegrations} className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Integração
                </Button>
              </div>
            </div>
          ) : (
            <Select
              value={values.selectedOptions.selectedIntegrationId || 'ALL'}
              onValueChange={handleIntegrationSelect}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione uma integração..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas as Integrações</SelectItem>
                {userIntegrations.map((integration: IUserIntegrations) => {
                  const integrationType = integrationTypes.find(
                    (it: IIntegrationTypes) => it._id === integration.integrationId,
                  );
                  const displayName =
                    integration.integrationData?.name ||
                    integrationType?.name ||
                    `Integração ${integrationType?.slug || 'Desconhecida'}`;

                  return (
                    <SelectItem key={integration._id} value={integration._id || ''}>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {integrationType?.slug || 'N/A'}
                        </Badge>
                        {displayName}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          )}
        </CardContent>
      </Card>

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
        <CardContent>
          {userIntegrations.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">
                Configure uma integração primeiro para ver as opções disponíveis.
              </div>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">Carregando pares de opções recomendados...</div>
            </div>
          ) : optionPairs.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">Nenhum par de opções disponível no momento.</div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
              {optionPairs.map((pair: OptionPair, pairIndex) => {
                const isSelected = selectedOptionPair?.option1.insurance._id === pair.option1.insurance._id;
                const isBest = pairIndex === 0;

                return (
                  <Card
                    key={`pair-${pair.option1.insurance._id}-${pair.option2.insurance._id}`}
                    className={`h-full relative cursor-pointer transition-all ${
                      isSelected ? 'border-primary bg-primary/5' : 'hover:border-primary/50'
                    } ${isBest ? 'border-green-500' : ''}`}
                    onClick={() => handleOptionPairSelect(pair)}
                  >
                    {/* {isBest && (
                      <Badge variant="secondary" className="absolute right-3 top-3 bg-primary/30 text-primary">
                        <Crown className="w-3 h-3" /> AI Suggestion
                      </Badge>
                    )} */}

                    <CardContent className="p-4">
                      <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium">Vencimento: {formatDate(pair.expiryDate)}</div>
                            <Badge variant="outline" className="text-xs">
                              {pair.expiryRaw}
                            </Badge>
                          </div>
                        </div>

                        {/* Option 1 */}
                        <div className="border rounded-lg p-3 bg-muted/30">
                          <div className="text-xs text-muted-foreground mb-2">OPÇÃO 1</div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <div className="text-xs text-muted-foreground">Strike ($)</div>
                              <div className="font-medium">${formatNumber(pair.option1.strike)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Coeficiente</div>
                              <div className="font-medium">{formatNumber(pair.option1.coefficient)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Preço Ask</div>
                              <div className="font-medium">{formatPrice(pair.option1.insurance.data?.ask_price)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Mark Price</div>
                              <div className="font-medium">{formatPrice(pair.option1.insurance.data?.mark_price)}</div>
                            </div>
                          </div>
                          {pair.option1.insurance.data?.instrument_name && (
                            <div className="text-xs text-muted-foreground mt-2">
                              {pair.option1.insurance.data.instrument_name}
                            </div>
                          )}
                        </div>

                        {/* Option 2 */}
                        <div className="border rounded-lg p-3 bg-muted/30">
                          <div className="text-xs text-muted-foreground mb-2">OPÇÃO 2</div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <div className="text-xs text-muted-foreground">Strike ($)</div>
                              <div className="font-medium">${formatNumber(pair.option2.strike)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Coeficiente</div>
                              <div className="font-medium">{formatNumber(pair.option2.coefficient)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Preço Ask</div>
                              <div className="font-medium">{formatPrice(pair.option2.insurance.data?.ask_price)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Mark Price</div>
                              <div className="font-medium">{formatPrice(pair.option2.insurance.data?.mark_price)}</div>
                            </div>
                          </div>
                          {pair.option2.insurance.data?.instrument_name && (
                            <div className="text-xs text-muted-foreground mt-2">
                              {pair.option2.insurance.data.instrument_name}
                            </div>
                          )}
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
        </CardContent>
      </Card>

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
                  <h4 className="font-medium text-sm">OPÇÃO 1</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Instrumento:</span>
                      <p className="font-medium">
                        {selectedOptionPair.option1.insurance.data?.instrument_name || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Strike:</span>
                      <p className="font-medium">${formatNumber(selectedOptionPair.option1.strike)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço Ask:</span>
                      <p className="font-medium">{formatPrice(selectedOptionPair.option1.insurance.data?.ask_price)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Coeficiente:</span>
                      <p className="font-medium">{formatNumber(selectedOptionPair.option1.coefficient)}</p>
                    </div>
                  </div>
                </div>

                {/* Option 2 Details */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">OPÇÃO 2</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Instrumento:</span>
                      <p className="font-medium">
                        {selectedOptionPair.option2.insurance.data?.instrument_name || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Strike:</span>
                      <p className="font-medium">${formatNumber(selectedOptionPair.option2.strike)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preço Ask:</span>
                      <p className="font-medium">{formatPrice(selectedOptionPair.option2.insurance.data?.ask_price)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Coeficiente:</span>
                      <p className="font-medium">{formatNumber(selectedOptionPair.option2.coefficient)}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Vencimento:</span>
                  <p className="font-medium">{formatDate(selectedOptionPair.expiryDate)}</p>
                  <Badge variant="outline">{selectedOptionPair.expiryRaw}</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <footer className="mt-8 flex items-center justify-between">
        <Button variant="outline" onClick={goPrev}>
          <ChevronLeftIcon /> Voltar
        </Button>
        <Button onClick={goNext} disabled={!selectedOptionPair || !selectedIntegrationSource}>
          Continuar <ChevronRightIcon />
        </Button>
      </footer>
    </div>
  );
}
