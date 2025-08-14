'use client';

import React from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const SATS_PER_BTC = 100_000_000;

function formatCurrencyUSD(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

export default function PricesCard() {
  const [btcUsdPrice, setBtcUsdPrice] = React.useState<number | null>(null);

  React.useEffect(() => {
    let mounted = true;
    async function fetchPrice() {
      try {
        const res = await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        const json = await res.json();
        const amount = Number.parseFloat(json?.data?.amount);
        if (mounted && Number.isFinite(amount)) setBtcUsdPrice(amount);
      } catch {}
    }
    fetchPrice();
    const interval = setInterval(fetchPrice, 60_000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const satUsdPrice = btcUsdPrice ? btcUsdPrice / SATS_PER_BTC : null;

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-xl">Preços</CardTitle>
        <CardDescription>Preço atual do Bitcoin e do Satoshi (USD)</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Bitcoin (1 BTC)</p>
          <p className="text-2xl font-semibold">{btcUsdPrice ? formatCurrencyUSD(btcUsdPrice) : '—'}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Satoshi (1 SAT)</p>
          <p className="text-2xl font-semibold">{satUsdPrice ? formatCurrencyUSD(satUsdPrice) : '—'}</p>
        </div>
      </CardContent>
    </Card>
  );
}
