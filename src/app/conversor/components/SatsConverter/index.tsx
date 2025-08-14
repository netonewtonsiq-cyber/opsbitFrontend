'use client';

import React from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

function formatNumberPtBR(value: number, options?: Intl.NumberFormatOptions) {
  return value.toLocaleString('pt-BR', options);
}

function parsePtBRNumber(value: string): number {
  if (!value) return 0;
  const sanitized = value.replace(/\s/g, '').replace(/\./g, '').replace(/,/g, '.');
  const parsed = Number.parseFloat(sanitized);
  return Number.isFinite(parsed) ? parsed : 0;
}

const SATS_PER_BTC = 100_000_000;

export default function SatsConverter() {
  const [usdText, setUsdText] = React.useState<string>('');
  const [btcText, setBtcText] = React.useState<string>('');
  const [satsText, setSatsText] = React.useState<string>('');
  const [lastEdited, setLastEdited] = React.useState<'USD' | 'BTC' | 'SATS'>('SATS');
  const [btcUsdPrice, setBtcUsdPrice] = React.useState<number | null>(null);

  // Fetch BTC-USD spot price (refresh every 60s)
  React.useEffect(() => {
    let mounted = true;
    async function fetchPrice() {
      try {
        const response = await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        const json = await response.json();
        const amount = Number.parseFloat(json?.data?.amount);
        if (mounted && Number.isFinite(amount)) {
          setBtcUsdPrice(amount);
        }
      } catch (err) {
        // Leave price as is on error
      }
    }
    fetchPrice();
    const interval = setInterval(fetchPrice, 60_000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Initialize with 4,000,000 sats when price arrives (to match example UX)
  React.useEffect(() => {
    if (btcUsdPrice && satsText === '') {
      const initialSats = 4_000_000;
      const btc = initialSats / SATS_PER_BTC;
      const usd = btc * btcUsdPrice;
      setUsdText(formatNumberPtBR(usd, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      setBtcText(formatNumberPtBR(btc, { maximumFractionDigits: 8 }));
      setSatsText(formatNumberPtBR(initialSats, { maximumFractionDigits: 0 }));
      setLastEdited('SATS');
    }
  }, [btcUsdPrice, satsText]);

  function recalcFromUSD(nextUsdText: string) {
    setUsdText(nextUsdText);
    setLastEdited('USD');
    const usd = parsePtBRNumber(nextUsdText);
    if (!btcUsdPrice || btcUsdPrice === 0) return;
    const btc = usd / btcUsdPrice;
    const sats = Math.round(btc * SATS_PER_BTC);
    setBtcText(formatNumberPtBR(btc, { maximumFractionDigits: 8 }));
    setSatsText(formatNumberPtBR(sats, { maximumFractionDigits: 0 }));
  }

  function recalcFromBTC(nextBtcText: string) {
    setBtcText(nextBtcText);
    setLastEdited('BTC');
    const btc = parsePtBRNumber(nextBtcText);
    const sats = Math.round(btc * SATS_PER_BTC);
    setSatsText(formatNumberPtBR(sats, { maximumFractionDigits: 0 }));
    if (!btcUsdPrice) return;
    const usd = btc * btcUsdPrice;
    setUsdText(formatNumberPtBR(usd, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  }

  function recalcFromSATS(nextSatsText: string) {
    // allow only integers visually but still parse gracefully
    setSatsText(nextSatsText);
    setLastEdited('SATS');
    const sats = Math.max(0, Math.floor(parsePtBRNumber(nextSatsText)));
    const btc = sats / SATS_PER_BTC;
    setBtcText(formatNumberPtBR(btc, { maximumFractionDigits: 8 }));
    if (!btcUsdPrice) return;
    const usd = btc * btcUsdPrice;
    setUsdText(formatNumberPtBR(usd, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-2xl text-primary">Conversor de Satoshi para USD</CardTitle>
        <CardDescription>Calcule a conversão de Satoshis para USD e BTC</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-xl border px-4 py-3">
          <span className="text-muted-foreground">$</span>
          <Input
            inputMode="decimal"
            className="border-0 p-0 text-3xl font-semibold focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder="0,00"
            value={usdText}
            onChange={(e) => recalcFromUSD(e.target.value)}
          />
          <span className="ml-auto text-sm text-muted-foreground">USD</span>
        </div>

        <div className="flex items-center gap-3 rounded-xl border px-4 py-3">
          <span className="text-muted-foreground">₿</span>
          <Input
            inputMode="decimal"
            className="border-0 p-0 text-3xl font-semibold focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder="0"
            value={btcText}
            onChange={(e) => recalcFromBTC(e.target.value)}
          />
          <span className="ml-auto text-sm text-muted-foreground">BTC</span>
        </div>

        <div className="flex items-center gap-3 rounded-xl border px-4 py-3">
          <span className="text-muted-foreground">🟡</span>
          <Input
            inputMode="numeric"
            className="border-0 p-0 text-3xl font-semibold focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder="0"
            value={satsText}
            onChange={(e) => recalcFromSATS(e.target.value)}
          />
          <span className="ml-auto text-sm text-muted-foreground">SATS</span>
        </div>

        <p className="text-xs text-muted-foreground">
          O Satoshi é uma minúscula subunidade do bitcoin. Cada bitcoin é composto por 100 milhões de satoshis. Este
          simples conversor usa taxas de câmbio em tempo real com base no último preço do Bitcoin.
        </p>
      </CardContent>
    </Card>
  );
}
