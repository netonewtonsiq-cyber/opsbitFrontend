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
import { useInsurancesStore } from '@/store/insurances.store';
import { IInsurance } from '@/types/Insurances';
import InsuranceCard from './components/InsuranceCard';

export default function SeguroTab() {
  const { insurances, count, isLoading, get, getInstrumentDates } = useInsurancesStore();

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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
