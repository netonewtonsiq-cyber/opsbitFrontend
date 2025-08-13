'use client';

import * as React from 'react';

import { ArrowRight, HelpCircle, SearchIcon } from 'lucide-react';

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
import { FloatButton } from '@/components/ui/float-button';
import { Input } from '@/components/ui/input';
import Pagination from '@/components/ui/pagination';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';
import { useInsurancesStore } from '@/store/insurances.store';
import { useUserIntegrationsStore } from '@/store/userIntegrations.store';
import { IInsurance } from '@/types/Insurances';
import InsuranceCard from './components/InsuranceCard';

export default function SeguroTab() {
  const { insurances, count, isLoading, get, getInstrumentDates } = useInsurancesStore();
  const { automationSettings, get: getAutomationSettings } = useAutomationSettingsStore();
  const { userIntegrations, get: getUserIntegrations } = useUserIntegrationsStore();

  const [page, setPage] = React.useState<number>(1);
  const [searchInput, setSearchInput] = React.useState<string>('');
  const [search, setSearch] = React.useState<string>('');
  const [instrumentDate, setInstrumentDate] = React.useState<string>('');
  const [instrumentDates, setInstrumentDates] = React.useState<{ raw: string; date: string }[]>([]);
  const [protectedValue, setProtectedValue] = React.useState<string>('');
  const [selectedInsurance, setSelectedInsurance] = React.useState<IInsurance | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState<boolean>(false);

  function formatNumber(value?: number | null) {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 }).format(value);
  }

  const userBalance = React.useMemo(() => {
    if (!userIntegrations || userIntegrations.length === 0) return null;
    const active = userIntegrations.find((ui) => ui?.isEnabled && ui?.status === 'ACTIVE') || userIntegrations[0];
    return active?.integrationData?.user?.balance ?? null;
  }, [userIntegrations]);

  const settlementPriceUsd = React.useMemo(() => {
    const maxPrice = automationSettings?.entranceAutomation?.maxPrice;
    const priceInterval = automationSettings?.entranceAutomation?.priceInterval;
    const ordersAmount = automationSettings?.entranceAutomation?.ordersAmount;

    if (
      maxPrice === undefined ||
      priceInterval === undefined ||
      ordersAmount === undefined ||
      maxPrice === null ||
      priceInterval === null ||
      ordersAmount === null
    ) {
      return null;
    }

    const maxP = Number(maxPrice);
    const interval = Number(priceInterval);
    const orders = Number(ordersAmount);
    const balanceSats = Number(userBalance ?? 0);

    console.log('--------------------------------');

    console.log('maxP', maxP);
    console.log('interval', interval);
    console.log('orders', orders);
    console.log('balanceSats', balanceSats);

    if (!isFinite(maxP) || !isFinite(interval) || !isFinite(orders)) return null;
    if (orders <= 0 || interval <= 0) return null;

    // According to the provided formula:
    // ((1/ ( [sum of (maxPrice - priceInterval), repeated ordersAmount times] / ordersAmount ))
    //   + ((userBalance/100000000) /(ordersAmount*priceInterval))) ^ (-1)
    // Calculate the average of the sum of (maxPrice - interval), repeated orders times
    // That is: sum = (maxPrice - interval) * orders, average = sum / orders = maxPrice - interval
    // But per instruction, let's explicitly sum (maxPrice - interval) orders times and average
    const sumOfDiffs = Array.from({ length: orders })
      .map((_, i) => maxP - interval * (i + 1))
      .reduce((acc, val) => acc + val, 0);
    console.log('sumOfDiffs1', sumOfDiffs);
    const averageOfSum = sumOfDiffs / orders;
    if (!isFinite(averageOfSum) || averageOfSum === 0) return null;

    console.log('averageOfSum2', averageOfSum);

    const termA = 1 / averageOfSum;
    const termB = balanceSats / 100000000 / (orders * interval);
    const sum = termA + termB;

    console.log('termA: 1 / averageOfSum', termA);
    console.log('termB: balanceSats / 100000000 / (orders * interval)', termB);
    console.log('sum: termA + termB', sum);

    console.log('sum ** -1', sum ** -1);

    if (!isFinite(sum) || sum === 0) return null;
    return sum ** -1;
  }, [
    automationSettings?.priceAlert?.maxPrice,
    automationSettings?.entranceAutomation?.priceInterval,
    automationSettings?.entranceAutomation?.ordersAmount,
    userBalance,
  ]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    getUserIntegrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch() {
    setSearch(searchInput.trim());
    setPage(1);
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  }

  function handleFinishPayment() {
    if (!selectedInsurance) return;
    // TODO: Integrate with the real payment flow/API
    // For now, this is a placeholder action
    console.log('Finishing payment with insurance:', {
      insurance: selectedInsurance,
      protectedValue,
    });
    setIsConfirmOpen(false);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-2xl">Seguros</CardTitle>
              <CardDescription>Gerencie seus seguros e proteções.</CardDescription>
            </div>
            <HelpCircle className="w-6 h-6 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <div className="text-xs text-muted-foreground">Valor de liquidação</div>
              <div className="text-lg font-semibold">
                {formatNumber(
                  insurances.find((it) => it?.data?.estimated_delivery_price !== undefined)?.data
                    ?.estimated_delivery_price ?? null,
                )}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Garantia disponivel</div>
              <div className="text-lg font-semibold">{formatNumber(userBalance)}</div>
            </div>
            {/* <div>
              <div className="text-xs text-muted-foreground">Garantia disponivel</div>
              <div className="text-lg font-semibold">{formatNumber(userBalance)}</div>
            </div> */}
            <div>
              <div className="text-xs text-muted-foreground">Proteção disponível</div>
              <div className="text-lg font-semibold">-</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Valor protegido (usd)</div>
              <Input
                placeholder="Informe o valor protegido"
                inputMode="decimal"
                value={protectedValue}
                onChange={(e) => setProtectedValue(e.target.value)}
                className="bg-muted/20"
              />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Preço de Líquidação (usd):</div>
              <div className="text-lg font-semibold">{formatNumber(settlementPriceUsd)}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div>
              <div className="text-xs text-muted-foreground">Alavancagem</div>
              <div className="text-lg font-semibold">{automationSettings?.entranceAutomation?.leverage ?? '-'}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Preço máximo para operar</div>
              <div className="text-lg font-semibold">{formatNumber(automationSettings?.priceAlert?.maxPrice)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Intervalo de preço para comprar</div>
              <div className="text-lg font-semibold">
                {formatNumber(automationSettings?.entranceAutomation?.priceInterval)}
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-2 md:items-center mt-6">
            <div className="flex-1 flex items-center gap-2">
              <Input
                placeholder="Buscar por instrumento, índice..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="bg-muted/20"
              />
              <Button onClick={handleSearch} disabled={isLoading}>
                <SearchIcon className="h-4 w-4" />
                Buscar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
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

      <div>
        {insurances.length === 0 ? (
          <div className="rounded-md border p-6 text-center text-muted-foreground">
            {isLoading ? 'Carregando...' : 'Nenhum registro encontrado'}
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {insurances.map((it: IInsurance) => (
              <InsuranceCard
                key={it._id || `${it.source}-${it.data?.instrument_name}`}
                insurance={it}
                setSelectedInsurance={setSelectedInsurance}
                selectedInsurance={selectedInsurance}
                settlementPriceUsd={settlementPriceUsd}
              />
            ))}
          </div>
        )}
      </div>

      <Pagination total={count} page={page} setPage={setPage} itemName="seguro" itemNamePlural="seguros" />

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

          <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirmar compra do seguro</DialogTitle>
                <DialogDescription>Revise os detalhes antes de confirmar.</DialogDescription>
              </DialogHeader>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Instrumento</span>
                  <span className="font-medium">{selectedInsurance?.data?.instrument_name || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Índice</span>
                  <span className="font-medium">{selectedInsurance?.data?.underlying_index || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Preço de marca</span>
                  <span className="font-medium">{formatNumber(selectedInsurance?.data?.mark_price)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Preço médio</span>
                  <span className="font-medium">{formatNumber(selectedInsurance?.data?.mid_price)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Valor protegido (USD)</span>
                  <span className="font-medium">{protectedValue || '-'}</span>
                </div>
              </div>

              <DialogFooter>
                <Button variant="secondary" onClick={() => setIsConfirmOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleFinishPayment}>Confirmar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
