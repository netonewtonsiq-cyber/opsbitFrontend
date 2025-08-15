'use client';

import * as React from 'react';

import { ArrowRight, ChevronDown, RefreshCcw, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FloatButton } from '@/components/ui/float-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Pagination from '@/components/ui/pagination';
import { Slider } from '@/components/ui/slider';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useInsurancesStore } from '@/store/insurances.store';
import { IBestInsurancesGroup, IInsurance } from '@/types/Insurances';
import InsuranceCard from './components/InsuranceCard';
import InsuranceConfirmDialog from './components/InsuranceConfirmDialog';

export default function SeguroTab() {
  const {
    insurances,
    bestInsurances,
    count,
    isLoading: isLoadingInsurances,
    get,
    getInstrumentDates,
    getBestInsurances,
  } = useInsurancesStore();
  const {
    automationSettings,
    get: getAutomationSettings,
    isLoading: isLoadingAutomationSettings,
    refreshBalance,
    updateEntranceAutomation,
  } = useAutomationSettingsStore();
  const { bitcoin, get: getBitcoin } = useBitcoinStore();

  const [page, setPage] = React.useState<number>(1);
  const search = '';
  const [instrumentDate, setInstrumentDate] = React.useState<string>('');
  const [instrumentDates, setInstrumentDates] = React.useState<{ raw: string; date: string }[]>([]);
  const [protectionPercent, setProtectionPercent] = React.useState<number>(100);
  const [selectedInsurance, setSelectedInsurance] = React.useState<
    (IInsurance & { additionalData?: Record<string, unknown> }) | null
  >(null);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState<boolean>(false);
  const [enabled, setEnabled] = React.useState<boolean>(false);
  const [totalInSats, setTotalInSats] = React.useState<number>(0);
  const [activeExpiryFilters, setActiveExpiryFilters] = React.useState<string[]>([]);
  const [isRefreshingBest, setIsRefreshingBest] = React.useState<boolean>(false);
  const [showAllOptions, setShowAllOptions] = React.useState<boolean>(false);

  function formatNumber(value?: number | null) {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
  }

  // Hydrate local form state from automation settings
  React.useEffect(() => {
    const s = automationSettings?.entranceAutomation;
    if (s) {
      setEnabled(Boolean(s.isEnabled));
      setTotalInSats(Number(s.balance ?? 0));
    }
  }, [automationSettings]);

  const settlementPriceUsd = React.useMemo(() => {
    const settlement = automationSettings?.entranceAutomation?.settlementPrice;
    if (settlement === undefined || settlement === null) return null;
    const asNumber = Number(settlement);
    return Number.isFinite(asNumber) ? asNumber : null;
  }, [automationSettings?.entranceAutomation?.settlementPrice]);

  const protectedUsd = React.useMemo(() => {
    if (!enabled) return 0;
    const settlement = settlementPriceUsd;
    if (!settlement || !Number.isFinite(settlement)) return 0;
    if (!Number.isFinite(totalInSats)) return 0;
    const usdOfBalance = (totalInSats / 100_000_000) * settlement; // convert sats -> BTC -> USD
    return (usdOfBalance * protectionPercent) / 100;
  }, [enabled, settlementPriceUsd, totalInSats, protectionPercent]);

  React.useEffect(() => {
    get({ page, search, instrumentDate: instrumentDate || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, instrumentDate]);

  React.useEffect(() => {
    (async () => {
      const dates = await getInstrumentDates({});
      setInstrumentDates((dates as unknown as { raw: string; date: string }[]) || []);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    getAutomationSettings();
    getBestInsurances?.();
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
      .filter(Boolean);
  }, [bestInsurances, activeExpiryFilters]);

  async function handleBalanceBlur() {
    const id = automationSettings?._id;
    if (!id) return;
    await updateEntranceAutomation(id, { balance: Number(totalInSats) });
  }

  async function handleRefreshBestInsurances() {
    try {
      setIsRefreshingBest(true);
      await getBestInsurances?.({ protectionPercent: protectionPercent ?? 100 });
    } finally {
      setIsRefreshingBest(false);
    }
  }

  // Confirmation dialog handled in `InsuranceConfirmDialog`

  return (
    <div className="space-y-4">
      <hr className="mb-6 mt-8" />
      <div className="mb-4">
        <h2 className="text-md font-bold">Mercado</h2>
        <p className="text-sm text-muted-foreground">
          Gerencie seus seguros e proteções. Selecione o vencimento e o percentual de proteção.
        </p>
      </div>
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted-foreground">Valor de liquidação (USD)</div>
              <div className="text-lg font-semibold">{formatNumber(settlementPriceUsd)}</div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="total-sats">
                Garantia disponível
                <span className="text-xs text-muted-foreground">(sats)</span>
              </Label>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    id="total-sats"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="decimal"
                    placeholder="Ex: 1000"
                    value={totalInSats}
                    onChange={(e) => setTotalInSats(Number(e.target.value))}
                    onBlur={handleBalanceBlur}
                    className="bg-muted/20 pr-12"
                    disabled={!enabled}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    sats
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={refreshBalance}
                  disabled={isLoadingAutomationSettings}
                  aria-label="Atualizar saldo"
                  title="Atualizar saldo"
                >
                  <RefreshCcw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-4 w-full flex justify-between items-center gap-4">
            <div className="w-full">
              <div className="text-xs text-muted-foreground">Percentual de proteção (%)</div>
              <div className="mt-2">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={[protectionPercent]}
                      onValueChange={(v) => setProtectionPercent(Number(v?.[0] ?? 0))}
                      disabled={!enabled}
                      aria-label="Percentual de proteção"
                    />
                  </div>
                  <span className="text-xs w-10 text-right">{protectionPercent}%</span>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Button
                size="sm"
                onClick={handleRefreshBestInsurances}
                disabled={isRefreshingBest}
                aria-label="Atualizar melhores opções"
                title="Atualizar melhores opções"
              >
                <Sparkles className={`w-4 h-4 mr-2 ${isRefreshingBest ? 'animate-spin' : ''}`} />
                Analisar com IA
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        {Array.isArray(bestInsurances) && bestInsurances.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-row justify-between items-center mb-2">
              <div className="mb-2">
                <h3 className="text-lg font-bold">Melhores opções</h3>
                <p className="text-sm text-muted-foreground">Sugestões de seguros com melhor custo-benefício.</p>
              </div>
              {/* Expiry filter tabs (multi-select, all active by default) */}
              <div className="mb-3 flex flex-wrap gap-2 items-center">
                <div>
                  <h3 className="text-sm font-bold text-muted-foreground">Filtre por vencimento:</h3>
                </div>

                {((bestInsurances as IBestInsurancesGroup[]) || []).slice(0, 3).map((g) => {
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
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {bestInsuranceCards.map((ins) => (
                <InsuranceCard
                  key={`best-${ins._id || `${ins.source}-${ins.data?.instrument_name}`}`}
                  insurance={ins}
                  setSelectedInsurance={setSelectedInsurance}
                  selectedInsurance={selectedInsurance}
                  btcUsd={bitcoin?.btcUsd}
                  isBestInsurance
                  protectionPercent={protectionPercent}
                  settlementPriceUsd={settlementPriceUsd ?? 0}
                  balance={totalInSats}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        {!showAllOptions ? (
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
                  {insurances.map((it: IInsurance) => (
                    <InsuranceCard
                      key={it._id || `${it.source}-${it.data?.instrument_name}`}
                      insurance={it}
                      setSelectedInsurance={setSelectedInsurance}
                      selectedInsurance={selectedInsurance}
                      protectionPercent={protectionPercent}
                      settlementPriceUsd={settlementPriceUsd ?? 0}
                      btcUsd={bitcoin?.btcUsd}
                      balance={totalInSats}
                    />
                  ))}
                </div>
              )}
            </div>

            <Pagination total={count} page={page} setPage={setPage} itemName="seguro" itemNamePlural="seguros" />
          </>
        )}
      </div>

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
            protectionPercent={protectionPercent}
            settlementPriceUsd={settlementPriceUsd ?? 0}
          />
        </>
      )}
    </div>
  );
}
