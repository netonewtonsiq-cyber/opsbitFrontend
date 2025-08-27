'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';
import * as React from 'react';

type StrategyRow = {
  id: string;
  name: string;
  type: string;
  status: string;
  createdAt: string;
};

export default function EstrategiasPage() {
  const router = useRouter();
  const { get: getUserStrategies, userOptionStrategies, isLoading: isLoadingUser } = useUserOptionStrategiesStore();
  const { get: getTypes, optionStrategiesTypes, isLoading: isLoadingTypes } = useOptionStrategiesTypesStore();

  React.useEffect(() => {
    getUserStrategies();
  }, [getUserStrategies]);

  React.useEffect(() => {
    if (optionStrategiesTypes.length === 0) {
      getTypes();
    }
  }, [optionStrategiesTypes.length, getTypes]);

  const rows: StrategyRow[] = React.useMemo(() => {
    const mapStatus = (s?: IUserOptionStrategies['status']): string => {
      switch (s) {
        case 'ACTIVE':
          return 'Ativa';
        case 'INACTIVE':
          return 'Inativa';
        case 'PENDING':
          return 'Pendente';
        case 'ERROR':
          return 'Erro';
        default:
          return '—';
      }
    };

    return (userOptionStrategies || []).map((u) => {
      const type = optionStrategiesTypes.find((t) => t._id === u.optionStrategyTypeId);
      return {
        id: u._id || `${u.optionStrategyTypeId}`,
        name: type?.name || 'Estratégia',
        type: type?.slug || type?.name || '—',
        status: mapStatus(u.status),
        createdAt: u.createdAt ? new Date(u.createdAt).toLocaleDateString('pt-BR') : '—',
      };
    });
  }, [userOptionStrategies, optionStrategiesTypes]);

  const isLoading = isLoadingUser || (optionStrategiesTypes.length === 0 && isLoadingTypes);
  const hasItems = rows.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Estratégias</h1>
          <p className="text-muted-foreground mt-1 text-sm">Gerencie e acompanhe suas estratégias.</p>
        </div>

        <Button asChild>
          <Link href="/estrategias/nova">
            <Plus /> Nova Estratégia
          </Link>
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Minhas estratégias</CardTitle>
          <CardDescription>Lista de estratégias configuradas.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-8 text-sm text-muted-foreground">Carregando estratégias...</div>
          ) : hasItems ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Criada em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((s) => (
                  <TableRow
                    key={s.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => router.push(`/estrategias/${s.id}`)}
                  >
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.type}</TableCell>
                    <TableCell>{s.status}</TableCell>
                    <TableCell>{s.createdAt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <p className="text-sm text-muted-foreground">Você ainda não possui estratégias cadastradas.</p>
              <Button asChild>
                <Link href="/estrategias/nova">
                  <Plus /> Criar primeira estratégia
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
