'use client';

import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUserInsurancesStore } from '@/store/userInsurances.store';
import { IUserInsurances } from '@/types/UserInsurances';

function formatNumber(value?: number | null) {
  if (value === undefined || value === null) return '-';
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
}

function formatDate(value?: Date | string) {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('pt-BR');
}

export default function MyInsurances() {
  const { userInsurances, isLoading, get } = useUserInsurancesStore();

  React.useEffect(() => {
    get();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Meus Seguros</h2>
        <p className="text-sm text-muted-foreground">Acompanhe os seguros comprados.</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={`skeleton-${i}`}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : userInsurances.length === 0 ? (
        <div className="rounded-md border p-6 text-center text-muted-foreground">Nenhum seguro encontrado</div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {userInsurances.map((u: IUserInsurances) => {
            const data = (u.insuranceData || {}) as { instrument_name?: string; underlying_index?: string };
            return (
              <Card key={u._id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-muted-foreground">Instrumento</div>
                      <div className="font-medium">{data?.instrument_name || '-'}</div>
                    </div>
                    {u.status ? <Badge variant="secondary">{u.status}</Badge> : null}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs text-muted-foreground">Preço de compra</div>
                      <div className="font-medium">{formatNumber(u.buyPrice)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Data da compra</div>
                      <div className="text-sm">{formatDate(u.buyDate)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Fonte</div>
                      <div className="font-medium">{u.source || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Índice</div>
                      <div className="font-medium">{data?.underlying_index || '-'}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
