'use client';

import React from 'react';

import { ResumeCard } from '@/components/cards/resume-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAutomationSettingsStore, useBitcoinStore, useUserInsurancesStore, useUserIntegrationsStore } from '@/store';
import { Activity, Cog, Link as LinkIcon, Shield, Wallet } from 'lucide-react';

function formatCurrencyUSD(value?: number | null) {
  if (!Number.isFinite(value as number)) return '—';
  return (value as number).toLocaleString('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

export default function Home() {
  const { bitcoin, isLoading: isLoadingBitcoin, get: getBitcoin } = useBitcoinStore();
  const { automationSettings, isLoading: isLoadingAutomation, get: getAutomation } = useAutomationSettingsStore();
  const { userIntegrations, isLoading: isLoadingIntegrations, get: getIntegrations } = useUserIntegrationsStore();
  const { userInsurances, isLoading: isLoadingUserInsurances, get: getUserInsurances } = useUserInsurancesStore();

  React.useEffect(() => {
    getBitcoin();
    getAutomation();
    getIntegrations();
    getUserInsurances();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const btcUsd = bitcoin?.btcUsd ?? null;
  const satUsd = bitcoin?.satUsd ?? (btcUsd ? btcUsd / 100_000_000 : null);

  const lnMarketsBalance = React.useMemo(() => {
    const balance = (userIntegrations?.[0]?.integrationData?.user as { balance?: number } | undefined)?.balance ?? 0;
    const first = (balance as number) / 100_000_000;
    return typeof first === 'number' ? first : null;
  }, [userIntegrations]);

  const automationsEnabled = automationSettings?.isEnabled ?? false;
  const automationsActive = automationSettings?.isActive ?? false;

  const isLoading = isLoadingBitcoin || isLoadingAutomation || isLoadingIntegrations || isLoadingUserInsurances;

  const kpis = [
    {
      title: 'Preço do Bitcoin',
      value: formatCurrencyUSD(btcUsd),
      description: 'Cotação atual em USD',
      bgColor: 'bg-amber-100',
      color: 'text-amber-600',
      icon: Activity,
    },
    {
      title: 'Preço do Satoshi',
      value: formatCurrencyUSD((satUsd ?? 0) * 100),
      description: '100 SAT em USD',
      bgColor: 'bg-blue-100',
      color: 'text-blue-600',
      icon: Activity,
    },
    {
      title: 'Saldo (LN Markets)',
      value: formatCurrencyUSD((lnMarketsBalance ?? 0) * (btcUsd ?? 0)),
      description: 'Saldo sintético em USD',
      bgColor: 'bg-emerald-100',
      color: 'text-emerald-600',
      icon: Wallet,
    },
    {
      title: 'Integrações',
      value: String(userIntegrations?.length || 0),
      description: 'Integrações conectadas',
      bgColor: 'bg-indigo-100',
      color: 'text-indigo-600',
      icon: LinkIcon,
    },
    {
      title: 'Automação',
      value: automationsEnabled ? (automationsActive ? 'Ativa' : 'Ligada') : 'Desligada',
      description: automationsEnabled ? 'Regras habilitadas' : 'Regras desabilitadas',
      bgColor: automationsEnabled ? 'bg-green-100' : 'bg-gray-100',
      color: automationsEnabled ? 'text-green-600' : 'text-gray-600',
      icon: Cog,
    },
    {
      title: 'Seguros',
      value: String(userInsurances?.length || 0),
      description: 'Seguros comprados',
      bgColor: 'bg-red-100',
      color: 'text-red-600',
      icon: Shield,
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Visão Geral</h1>
        <p className="text-sm text-muted-foreground">Resumo de mercado e operações para orientar suas decisões.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {kpis.map((card, idx) => (
          <ResumeCard key={`${card.title}-${idx}`} card={card} isLoading={isLoading} />
        ))}
      </div>

      <div>
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-xl">Mercado</CardTitle>
            <CardDescription>Movimentação do preço em tempo real</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <div className="rounded-lg border overflow-hidden">
                <iframe
                  title="BTC Chart"
                  src="https://s.tradingview.com/widgetembed/?symbol=BINANCE:BTCUSDT&interval=60&theme=dark&style=1&timezone=Etc/UTC&withdateranges=1&hidelegend=1&hidetoptoolbar=1&hidesidetoolbar=1&allow_symbol_change=1&locale=br"
                  className="h-[420px] w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
