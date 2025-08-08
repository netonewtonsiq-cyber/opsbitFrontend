'use client';

import type { Integration } from '@/app/integracoes/types';
import IntegrationCard from '@/components/cards/integration-card';
import IntegrationModal from '@/components/modals/IntegrationModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search } from 'lucide-react';
import * as React from 'react';

const MOCK_INTEGRATIONS: Integration[] = [
  {
    id: 'lnm',
    name: 'LNMarkets API',
    provider: 'LNMarkets',
    status: 'pending',
    updatedAt: '27/01/2025, 07:30',
    description: 'Lightning Network derivatives trading platform',
    apiKey: 'lnm_live_2vbld8x9p0q1',
    scopes: ['read', 'trade'],
  },
  {
    id: 'binance-spot',
    name: 'Binance Spot',
    provider: 'Binance',
    status: 'connected',
    updatedAt: '27/01/2025, 08:45',
    description: 'Spot trading on Binance exchange',
    apiKey: 'bin_spot_ka91n29s8d1',
    scopes: ['read', 'trade', 'withdraw'],
  },
  {
    id: 'tradingview',
    name: 'TradingView Signals',
    provider: 'TradingView',
    status: 'connected',
    updatedAt: '27/01/2025, 08:50',
    description: 'Automated trading signals from TradingView',
    scopes: ['read'],
  },
  {
    id: 'telegram',
    name: 'Telegram Notifications',
    provider: 'Telegram',
    status: 'error',
    updatedAt: '26/01/2025, 05:20',
    description: 'Real-time trading notifications via Telegram',
    scopes: ['send_messages'],
  },
];

export default function IntegracoesScreen() {
  const [query, setQuery] = React.useState('');
  const [status, setStatus] = React.useState<string>('all');
  const [openModal, setOpenModal] = React.useState(false);
  const [items, setItems] = React.useState<Integration[]>(MOCK_INTEGRATIONS);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      const matchesQuery = q
        ? [it.name, it.provider, it.description ?? '', it.scopes?.join(' ') ?? ''].join(' ').toLowerCase().includes(q)
        : true;
      const matchesStatus = status === 'all' ? true : it.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [query, status, items]);

  const modalOptions = React.useMemo(
    () => [
      {
        id: 'lnm',
        name: 'LNMarkets API',
        provider: 'LNMarkets',
        description: 'Lightning Network derivatives trading platform',
        requiresApiKey: true,
        scopes: ['read', 'trade'],
      },
      {
        id: 'binance-spot',
        name: 'Binance Spot',
        provider: 'Binance',
        description: 'Spot trading on Binance exchange',
        requiresApiKey: true,
        scopes: ['read', 'trade', 'withdraw'],
      },
      {
        id: 'tradingview',
        name: 'TradingView Signals',
        provider: 'TradingView',
        description: 'Automated trading signals from TradingView',
        requiresApiKey: false,
        scopes: ['read'],
      },
      {
        id: 'telegram',
        name: 'Telegram Notifications',
        provider: 'Telegram',
        description: 'Real-time trading notifications via Telegram',
        requiresApiKey: true,
        scopes: ['send_messages'],
      },
    ],
    [],
  );

  const handleCreateIntegration = async ({ optionId, apiKey }: { optionId: string; apiKey?: string }) => {
    const opt = modalOptions.find((o) => o.id === optionId);
    if (!opt) return;
    const newItem: Integration = {
      id: `${optionId}-${Date.now()}`,
      name: opt.name,
      provider: opt.provider,
      description: opt.description,
      scopes: opt.scopes,
      status: 'connected',
      updatedAt: new Date().toLocaleString('pt-BR'),
      apiKey,
    };
    setItems((prev) => [newItem, ...prev]);
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Integrações</h1>
          <p className="text-sm text-muted-foreground">Gerencie suas conexões com exchanges e serviços</p>
        </div>

        <Button
          className="bg-primary hover:bg-[#00e685] text-primary-foreground rounded-[0.5rem]"
          onClick={() => setOpenModal(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Integração
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-end">
        <div className="flex-1">
          <Label htmlFor="search" className="sr-only">
            Buscar integrações
          </Label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Buscar integrações..."
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="w-full md:w-[220px]">
          <Label className="mb-1 block">Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="connected">Conectado</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="error">Erro</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((intg) => (
          <IntegrationCard key={intg.id} {...intg} />
        ))}
      </div>

      <IntegrationModal
        open={openModal}
        onOpenChange={setOpenModal}
        options={modalOptions}
        onSubmit={handleCreateIntegration}
      />
    </div>
  );
}
