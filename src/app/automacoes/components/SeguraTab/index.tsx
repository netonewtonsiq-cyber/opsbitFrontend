'use client';

import * as React from 'react';

import { SearchIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Pagination from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useInsurancesStore } from '@/store/insurances.store';
import { IInsurance } from '@/types/Insurances';

export default function SeguraTab() {
  const { insurances, count, isLoading, get, getInstrumentDates } = useInsurancesStore();

  const [page, setPage] = React.useState<number>(1);
  const [searchInput, setSearchInput] = React.useState<string>('');
  const [search, setSearch] = React.useState<string>('');
  const [instrumentDate, setInstrumentDate] = React.useState<string>('');
  const [instrumentDates, setInstrumentDates] = React.useState<{ raw: string; date: string }[]>([]);

  React.useEffect(() => {
    get({ page, search, instrumentDate: instrumentDate || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, instrumentDate]);

  React.useEffect(() => {
    (async () => {
      const dates = await getInstrumentDates({});
      setInstrumentDates(dates || []);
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

  function formatNumber(value?: number) {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 }).format(value);
  }

  function formatDate(value?: Date | string) {
    if (!value) return '-';
    const d = typeof value === 'string' ? new Date(value) : value;
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleString('pt-BR');
  }

  return (
    <div className="space-y-4">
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

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Instrumento</TableHead>
                  <TableHead>Fonte</TableHead>
                  <TableHead className="text-right">Último</TableHead>
                  <TableHead className="text-right">Preço de marca</TableHead>
                  <TableHead className="text-right">Volume</TableHead>
                  <TableHead className="text-right">OI</TableHead>
                  <TableHead>Atualizado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {insurances.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      {isLoading ? 'Carregando...' : 'Nenhum registro encontrado'}
                    </TableCell>
                  </TableRow>
                )}
                {insurances.map((it: IInsurance) => (
                  <TableRow key={it._id || `${it.source}-${it.data?.instrument_name}`}>
                    <TableCell className="font-medium">{it.data?.instrument_name || '-'}</TableCell>
                    <TableCell>{it.source || '-'}</TableCell>
                    <TableCell className="text-right">{formatNumber(it.data?.last)}</TableCell>
                    <TableCell className="text-right">{formatNumber(it.data?.mark_price)}</TableCell>
                    <TableCell className="text-right">{formatNumber(it.data?.volume)}</TableCell>
                    <TableCell className="text-right">{formatNumber(it.data?.open_interest)}</TableCell>
                    <TableCell>{formatDate(it.updatedAt || it.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination total={count} page={page} setPage={setPage} itemName="seguro" itemNamePlural="seguros" />
        </CardContent>
      </Card>
    </div>
  );
}
