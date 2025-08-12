'use client';

import * as React from 'react';

import { HelpCircle, SearchIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Pagination from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useInsurancesStore } from '@/store/insurances.store';
import { IInsurance } from '@/types/Insurances';
import InsuranceCard from './components/InsuranceCard';

export default function SeguraTab() {
  const { insurances, count, isLoading, get, getInstrumentDates } = useInsurancesStore();

  const [page, setPage] = React.useState<number>(1);
  const [searchInput, setSearchInput] = React.useState<string>('');
  const [search, setSearch] = React.useState<string>('');
  const [instrumentDate, setInstrumentDate] = React.useState<string>('');
  const [instrumentDates, setInstrumentDates] = React.useState<{ raw: string; date: string }[]>([]);
  const [protectedValue, setProtectedValue] = React.useState<string>('');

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

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-2xl">Central de Ajuda</CardTitle>
              <CardDescription>
                Encontre respostas rápidas, tutoriais e formas de contato com o nosso suporte.
              </CardDescription>
            </div>
            <HelpCircle className="w-6 h-6 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent className="py-4">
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
              <div className="text-xs text-muted-foreground">Valor protegido</div>
              <Input
                placeholder="Informe o valor protegido"
                inputMode="decimal"
                value={protectedValue}
                onChange={(e) => setProtectedValue(e.target.value)}
                className="bg-muted/20"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Seguros (mercado)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-2 md:items-center">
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

            <div className="w-full md:w-56">
              <Select
                value={instrumentDate || undefined}
                onValueChange={(v) => {
                  if (v === 'all') {
                    setInstrumentDate('');
                  } else {
                    setInstrumentDate(v);
                  }
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Vencimento (DDMMMYY)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as datas</SelectItem>
                  {instrumentDates.map((d) => (
                    <SelectItem key={d.raw} value={d.raw}>
                      {d.raw}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="px-4 py-4 gap-2">
        <div>
          <h3 className="text-sm font-bold">Vencimentos</h3>
        </div>
        <div className="flex flex-row overflow-x-auto gap-2">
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
      </Card>

      <div>
        {insurances.length === 0 ? (
          <div className="rounded-md border p-6 text-center text-muted-foreground">
            {isLoading ? 'Carregando...' : 'Nenhum registro encontrado'}
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {insurances.map((it: IInsurance) => (
              <InsuranceCard key={it._id || `${it.source}-${it.data?.instrument_name}`} insurance={it} />
            ))}
          </div>
        )}
      </div>

      <Pagination total={count} page={page} setPage={setPage} itemName="seguro" itemNamePlural="seguros" />
    </div>
  );
}
