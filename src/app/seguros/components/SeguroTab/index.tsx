'use client';

import * as React from 'react';

import { ArrowRight, ChevronDown } from 'lucide-react';

import IntegrationSelect from '@/app/estrategias/nova/components/StepOptions/components/IntegrationSelect';
import { Button } from '@/components/ui/button';
import { FloatButton } from '@/components/ui/float-button';
import Pagination from '@/components/ui/pagination';
import { FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useInsurancesStore } from '@/store/insurances.store';
import { IBestInsurancesGroup, IInsurance } from '@/types/Insurances';
import { IIntegrationTypes } from '@/types/IntegrationTypes';
import ConfigurationsForm, { ModeEnum } from './components/ConfigurationsForm';
import InsuranceCard from './components/InsuranceCard';
import InsuranceConfirmDialog from './components/InsuranceConfirmDialog';

export default function SeguroTab() {
  const {
    insurances,
    settlementPriceDetails,
    bestInsurances,
    count,
    isLoading: isLoadingInsurances,
    get,
    getInstrumentDates,
    getBestInsurances,
  } = useInsurancesStore();
  const { bitcoin, get: getBitcoin } = useBitcoinStore();

  const [page, setPage] = React.useState<number>(1);
  const [instrumentDate, setInstrumentDate] = React.useState<string>('');
  const [instrumentDates, setInstrumentDates] = React.useState<{ raw: string; date: string }[]>([]);
  const [selectedInsurance, setSelectedInsurance] = React.useState<
    (IInsurance & { additionalData?: Record<string, unknown> }) | null
  >(null);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState<boolean>(false);
  const [activeExpiryFilters, setActiveExpiryFilters] = React.useState<string[]>([]);
  const [isRefreshingBest, setIsRefreshingBest] = React.useState<boolean>(false);
  const [showAllOptions, setShowAllOptions] = React.useState<boolean>(false);

  const [selectedUserIntegrationId, setSelectedUserIntegrationId] = React.useState<string | null>(null);

  const [configurations, setConfigurations] = React.useState<{
    totalGuarantees: number;
    ordersCount: number;
    priceIntervalUsd: number;
    orderPrice: number;
    initialPriceUsd: number;
    mode: ModeEnum;
    protectionPercent: number;
    orders: Array<{
      amountUsd: number;
      priceUsd: number;
    }>;
    liquidationPrice?: number;
  }>({
    totalGuarantees: 0,
    ordersCount: 0,
    priceIntervalUsd: 0,
    orderPrice: 0,
    initialPriceUsd: 0,
    mode: ModeEnum.COIN_M_ALAVANCAGEM,
    protectionPercent: 100,
    orders: [],
  liquidationPrice: 0,
  });

  const protectedUsd = React.useMemo(() => {
    const settlement = settlementPriceDetails?.settlementPriceUsd;
    if (!settlement || !Number.isFinite(settlement)) return 0;
    if (!Number.isFinite(configurations.totalGuarantees)) return 0;
    const usdOfBalance = (configurations.totalGuarantees / 100_000_000) * settlement;
    return (usdOfBalance * configurations.protectionPercent) / 100;
  }, [settlementPriceDetails, configurations.totalGuarantees, configurations.protectionPercent]);

  React.useEffect(() => {
    get({ page, instrumentDate: instrumentDate || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, instrumentDate]);

  React.useEffect(() => {
    (async () => {
      const dates = await getInstrumentDates({});
      setInstrumentDates((dates as unknown as { raw: string; date: string }[]) || []);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!bitcoin) {
      getBitcoin();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize expiry filters when best insurances arrive (pick up to three groups)
  React.useEffect(() => {
    if (!Array.isArray(bestInsurances)) return;
    const groups = (bestInsurances as IBestInsurancesGroup[]) || [];
    const topThree = groups.slice(0, 3).map((g) => g.expiryRaw);
    setActiveExpiryFilters((prev) => (prev.length === 0 ? topThree : prev));
  }, [bestInsurances]);

  // Build flattened cards from selected expiry filters (all selected by default)
  const bestInsuranceCards: IInsurance[] = React.useMemo(() => {
    if (!Array.isArray(bestInsurances)) return [];
    const groups = (bestInsurances as IBestInsurancesGroup[]) || [];
    const selectedSet = new Set(
      activeExpiryFilters.length ? activeExpiryFilters : groups.slice(0, 3).map((g) => g.expiryRaw),
    );
    return groups
      .filter((g) => selectedSet.has(g.expiryRaw))
      .flatMap((g) => g.items?.map((it) => it.insurance) || [])
      .filter(Boolean)
      .sort((a, b) => {
        const priceA = a.parsed?.ask_price ?? Infinity;
        const priceB = b.parsed?.ask_price ?? Infinity;
        return priceA - priceB;
      });
  }, [bestInsurances, activeExpiryFilters]);

  async function handleRefreshBestInsurances() {
    try {
      setIsRefreshingBest(true);
      await getBestInsurances?.({
        ...configurations,
        userIntegrationId: selectedUserIntegrationId || undefined,
      });
    } finally {
      setIsRefreshingBest(false);
    }
  }

  const handleIntegrationSelect = (payload: {
    integrationId: string;
    integrationType: IIntegrationTypes | undefined;
  }) => {
    const { integrationId } = payload;
    setSelectedUserIntegrationId(integrationId);
  };

  // Helper functions for managing orders
  const addOrder = () => {
    const newOrders = [...configurations.orders, { amountUsd: 0, priceUsd: 0 }];
    setConfigurations({ ...configurations, orders: newOrders });
  };

  const removeOrder = (index: number) => {
    const newOrders = configurations.orders.filter((_, i) => i !== index);
    setConfigurations({ ...configurations, orders: newOrders });
  };

  const updateOrder = (index: number, field: 'amountUsd' | 'priceUsd', value: number) => {
    const newOrders = [...configurations.orders];
    newOrders[index] = { ...newOrders[index], [field]: value };
    setConfigurations({ ...configurations, orders: newOrders });
  };

  return (
    <div className="space-y-6">
      <ConfigurationsForm
        values={configurations}
        onChange={setConfigurations}
        handleRefreshBestInsurances={handleRefreshBestInsurances}
        isRefreshingBest={isRefreshingBest}
        addOrder={addOrder}
        removeOrder={removeOrder}
        updateOrder={updateOrder}
      />

      <IntegrationSelect
        selectedIntegrationId={selectedUserIntegrationId || 'ALL'}
        onChange={handleIntegrationSelect}
      />

      <div>
        {Array.isArray(bestInsurances) && bestInsurances.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-row justify-between items-center">
              <div className="mb-2">
                <h3 className="text-lg font-bold">Melhores opções</h3>
                <p className="text-sm text-muted-foreground">Sugestões de seguros com melhor custo-benefício.</p>
              </div>
              {/* Expiry filter tabs (multi-select, all active by default) */}
              {!isLoadingInsurances && (
                <div className="mb-3 flex flex-wrap gap-2 items-center">
                  <div>
                    <h3 className="text-sm font-bold text-muted-foreground">Filtre por vencimento:</h3>
                  </div>

                  {((bestInsurances as IBestInsurancesGroup[]) || []).map((g) => {
                    const active = activeExpiryFilters.includes(g.expiryRaw);
                    return (
                      <Button
                        key={g.expiryRaw}
                        variant="outline"
                        size="sm"
                        className={`${active ? 'border-primary text-primary' : 'text-muted-foreground'} cursor-pointer`}
                        onClick={() =>
                          setActiveExpiryFilters((prev) =>
                            prev.includes(g.expiryRaw) ? prev.filter((v) => v !== g.expiryRaw) : [...prev, g.expiryRaw],
                          )
                        }
                        title={g.expiryRaw}
                      >
                        {g.expiryDate}
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>
            {(!isLoadingInsurances && settlementPriceDetails?.settlementPriceUsd) && (
              <div className="text-lg font-bold text-primary mb-1">
                Preço de liquidação:{' '}
                {FormatPriceToUsdCurrencyString(Math.round(settlementPriceDetails?.settlementPriceUsd))} USD
              </div>
            )}
            {/* {settlementPriceDetails?.medianPrice && (
              <div className="text-sm text-muted-foreground mb-1">
                Preço de médio de compra:{' '}
                {FormatPriceToUsdCurrencyString(Math.round(settlementPriceDetails?.medianPrice))} USD
              </div>
            )}
            {settlementPriceDetails?.totalAmount && (
              <div className="text-sm text-muted-foreground mb-4">
                Total comprado: {FormatPriceToUsdCurrencyString(Math.round(settlementPriceDetails?.totalAmount))} USD
              </div>
            )} */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {!isLoadingInsurances && bestInsuranceCards
                ?.sort((a, b) => {
                  const priceA = a.parsed?.ask_price ?? Infinity;
                  const priceB = b.parsed?.ask_price ?? Infinity;
                  return priceA - priceB;
                })
                ?.map((ins) => (
                  <InsuranceCard
                    key={`best-${ins._id || `${ins.source}-${ins.data?.instrument_name}`}`}
                    insurance={ins}
                    setSelectedInsurance={setSelectedInsurance}
                    selectedInsurance={selectedInsurance}
                    btcUsd={bitcoin?.btcUsd}
                    isBestInsurance
                    protectionPercent={configurations.protectionPercent}
                    settlementPriceUsd={settlementPriceDetails?.settlementPriceUsd ?? 0}
                    balance={configurations.totalGuarantees}
                    mode={configurations.mode}
                  />
                ))}
            </div>
          </div>
        )}
      </div>

      {/* {!isLoadingInsurances && (
        <div>
          {!showAllOptions && (bestInsurances?.length ?? 0) > 0 ? (
            <div className="flex justify-center">
              <Button
                variant="outline"
                className="text-muted-foreground"
                type="button"
                onClick={() => setShowAllOptions(true)}
                aria-label="Mostrar todas as opções"
                title="Mostrar todas as opções"
              >
                Ver todas as opções <ChevronDown className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <>
              <div>
                <div className="mb-2">
                  <h3 className="text-lg font-bold">Todas as opções</h3>
                  <p className="text-sm text-muted-foreground">
                    Gerencie seus seguros e proteções. Selecione o vencimento e o percentual de proteção.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold">Selecione o vencimento:</h3>
                </div>
                <div className="flex flex-row overflow-x-auto gap-2 mt-1">
                  {instrumentDates.map((d) => (
                    <Button
                      key={d.raw}
                      className={`flex-shrink-0 cursor-pointer ${
                        instrumentDate === d.raw
                          ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
                          : 'bg-muted hover:bg-white/10'
                      }`}
                      variant="outline"
                      size="sm"
                      onClick={() => setInstrumentDate(d.raw)}
                      title={d.raw}
                    >
                      {d.date}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                {insurances.length === 0 ? (
                  <div className="rounded-md border p-6 text-center text-muted-foreground">
                    {isLoadingInsurances ? 'Carregando...' : 'Nenhum registro encontrado'}
                  </div>
                ) : (
                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {[...insurances]
                      .sort((a, b) => {
                        const priceA = a.parsed?.ask_price ?? Infinity;
                        const priceB = b.parsed?.ask_price ?? Infinity;
                        return priceA - priceB;
                      })
                      .map((it: IInsurance) => (
                        <InsuranceCard
                          key={it._id || `${it.source}-${it.data?.instrument_name}`}
                          insurance={it}
                          setSelectedInsurance={setSelectedInsurance}
                          selectedInsurance={selectedInsurance}
                          protectionPercent={configurations.protectionPercent}
                          settlementPriceUsd={settlementPriceDetails?.settlementPriceUsd ?? 0}
                          btcUsd={bitcoin?.btcUsd}
                          balance={configurations.totalGuarantees}
                          mode={configurations.mode}
                        />
                      ))}
                  </div>
                )}
              </div>

              <Pagination total={count} page={page} setPage={setPage} itemName="seguro" itemNamePlural="seguros" />
            </>
          )}
        </div>
      )} */}

      {isLoadingInsurances && (
        <div className="rounded-md border p-6 text-center text-muted-foreground">Carregando seguros...</div>
      )}

      {(!isLoadingInsurances && bestInsuranceCards.length === 0) && (
        <div className="rounded-md border p-6 text-center text-muted-foreground">
          Nenhum seguro encontrado. Ajuste as configurações acima e pesquise novamente.
        </div>
      )}

      {selectedInsurance && (
        <>
          <FloatButton
            variant="primary"
            size="lg"
            position="bottom-right"
            onClick={() => setIsConfirmOpen(true)}
            aria-label="Finalizar pagamento"
            title="Finalizar pagamento"
            className="flex items-center gap-2 rounded-sm w-[320px] h-[50px] shadow-sm hover:shadow-md cursor-pointer"
          >
            <h2 className="text-sm font-semibold">Confirmar seguro</h2>
            <ArrowRight className="w-4 h-4" />
          </FloatButton>

          <InsuranceConfirmDialog
            open={isConfirmOpen}
            onOpenChange={setIsConfirmOpen}
            insurance={selectedInsurance as IInsurance & { additionalData?: Record<string, unknown> }}
            protectedUsd={protectedUsd}
            protectionPercent={configurations.protectionPercent}
            settlementPriceUsd={settlementPriceDetails?.settlementPriceUsd ?? 0}
            userIntegrationId={selectedUserIntegrationId || undefined}
            balance={configurations.totalGuarantees}
            mode={configurations.mode}
          />
        </>
      )}
    </div>
  );
}
