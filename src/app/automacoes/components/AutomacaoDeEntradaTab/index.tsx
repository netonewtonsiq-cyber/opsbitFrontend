'use client';

import { useEffect, useState } from 'react';

import { RefreshCcw, Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';

export default function AutomacaoDeEntradaTab() {
  const { automationSettings, isLoading, updateEntranceAutomation, refreshBalance } = useAutomationSettingsStore();

  // Form state
  const [enabled, setEnabled] = useState<boolean>(false);
  const [totalInSats, setTotalInSats] = useState<number>(0);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [priceIntervalUsd, setPriceIntervalUsd] = useState<number>(0);
  const [initialPriceUsd, setInitialPriceUsd] = useState<number>(0);
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(0);
  const [leverageX, setLeverageX] = useState<number>(0);

  // Hydrate local state from store
  useEffect(() => {
    const s = automationSettings?.entranceAutomation;
    if (s) {
      setEnabled(Boolean(s.isEnabled));
      setTotalInSats(Number(s.balance ?? 0));
      setOrdersCount(Number(s.maxOrders ?? 0));
      setPriceIntervalUsd(Number(s.priceInterval ?? 0));
      setInitialPriceUsd(Number(s.orderPrice ?? 0));
      setMaxPriceUsd(Number(s.maxPrice ?? 0));
      setLeverageX(Number(s.leverage ?? 0));
    }
  }, [automationSettings]);

  const handleSave = async () => {
    const id = automationSettings?._id;
    if (!id) return;
    await updateEntranceAutomation(id, {
      isEnabled: enabled,
      maxOrders: ordersCount,
      priceInterval: priceIntervalUsd,
      maxPrice: maxPriceUsd,
      leverage: leverageX,
      balance: totalInSats,
      orderPrice: initialPriceUsd,
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Center: Automação de Entrada Form */}
      <Card className="lg:col-span-6 col-span-12">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Automação de Entrada</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-md bg-primary/10">
            <span className="font-medium">Ativar / Desativar</span>
            <Switch
              checked={enabled}
              onCheckedChange={(v: boolean) => setEnabled(Boolean(v))}
              aria-label="Ativar/Desativar automação de entrada"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="max-price">
                Preço máximo do Bitcoin
                <span className="text-xs text-muted-foreground">($)</span>
              </Label>
              <div className="relative">
                <Input
                  id="max-price"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="decimal"
                  placeholder="Ex: 90000"
                  value={maxPriceUsd}
                  onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
                  className="bg-muted/20 pr-12"
                  disabled={!enabled}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  USD
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="total-sats">
                Valor total de garantias
                <span className="text-xs text-muted-foreground">(sats)</span>
              </Label>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    id="total-sats"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="decimal"
                    placeholder="Ex: 1000"
                    value={totalInSats}
                    onChange={(e) => setTotalInSats(Number(e.target.value))}
                    className="bg-muted/20 pr-12"
                    disabled={!enabled}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    sats
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={refreshBalance}
                  disabled={isLoading}
                  aria-label="Atualizar saldo"
                  title="Atualizar saldo"
                >
                  <RefreshCcw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="leverage">
                Alavancagem
                <span className="text-xs text-muted-foreground">(x)</span>
              </Label>
              <div className="relative">
                <Input
                  id="leverage"
                  type="number"
                  min={1}
                  step={1}
                  inputMode="decimal"
                  placeholder="Ex: 10"
                  value={leverageX}
                  onChange={(e) => setLeverageX(Number(e.target.value))}
                  className="bg-muted/20 pr-10"
                  disabled={!enabled}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  x
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price-interval">
                Intervalo de preço
                <span className="text-xs text-muted-foreground">($)</span>
              </Label>
              <div className="relative">
                <Input
                  id="price-interval"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="decimal"
                  placeholder="Ex: 100"
                  value={priceIntervalUsd}
                  onChange={(e) => setPriceIntervalUsd(Number(e.target.value))}
                  className="bg-muted/20 pr-12"
                  disabled={!enabled}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  USD
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="orders-count">Quantidade de ordens</Label>
              <Input
                id="orders-count"
                type="number"
                min={1}
                step={1}
                inputMode="decimal"
                placeholder="Ex: 5"
                value={ordersCount}
                onChange={(e) => setOrdersCount(Number(e.target.value))}
                className="bg-muted/20"
                disabled={!enabled}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="order-price">
                Preço da ordem
                <span className="text-xs text-muted-foreground">($)</span>
              </Label>
              <div className="relative">
                <Input
                  id="order-price"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="decimal"
                  placeholder="Ex: 85000"
                  value={initialPriceUsd}
                  onChange={(e) => setInitialPriceUsd(Number(e.target.value))}
                  className="bg-muted/20 pr-12"
                  disabled={!enabled}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  USD
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Button
              onClick={handleSave}
              className="w-full rounded-[0.5rem]"
              disabled={!enabled || isLoading || !automationSettings?._id}
            >
              <Save className="w-4 h-4" />
              Salvar configurações
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Right: Relatório de Automações */}
      <Card className="lg:col-span-6 col-span-12">
        <CardHeader>
          <CardTitle className="text-lg">Relatório de Automações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* StopGain static info (as in the design) */}
          <div className="rounded-md border p-3">
            <div className="font-semibold text-primary mb-2">STOPGAIN</div>
            <div className="text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span>Percentual de ativação do StopGain</span>
                <span className="text-primary font-semibold">3%</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Intervalo de atualização</span>
                <span className="text-primary font-semibold">$500.00</span>
              </div>
              <div className="mt-2 rounded-md border bg-muted/10 p-3 text-muted-foreground">
                <p>
                  Determina o intervalo em dólares para ajustes automáticos no StopGain. O StopGain é atualizado a cada
                  <span className="font-semibold text-primary"> $500.00 </span> de alta no preço do Bitcoin, protegendo
                  os ganhos.
                </p>
              </div>
            </div>
          </div>

          {/* Summary of current configuration */}
          <div className="rounded-md border p-3">
            <div className="font-semibold text-primary mb-2">AUTOMAÇÃO DE ENTRADA</div>
            <div className="text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span>Valor total de garantias em satoshi</span>
                <span className="text-primary font-semibold">{totalInSats || '-'} sats</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Quantidade de ordens</span>
                <span className="text-primary font-semibold">{ordersCount || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Preço da ordem</span>
                <span className="text-primary font-semibold">{initialPriceUsd || '-'} USD</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Variação de preço entre ordens</span>
                <span className="text-primary font-semibold">{priceIntervalUsd || '-'} USD</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Preço máximo do Bitcoin para operar</span>
                <span className="text-primary font-semibold">{maxPriceUsd || '-'} USD</span>
              </div>

              <div className="flex items-center justify-between">
                <span>Alavancagem</span>
                <span className="text-primary font-semibold">{leverageX ? `${leverageX}x` : '-'}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
