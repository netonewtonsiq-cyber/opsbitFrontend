'use client';

import { useEffect, useState } from 'react';

import { Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';

export default function AutomacaoDeEntradaTab() {
  const { automationSettings, isLoading, updateEntranceAutomation } = useAutomationSettingsStore();

  // Form state
  const [enabled, setEnabled] = useState<boolean>(false);
  const [totalInSats, setTotalInSats] = useState<number>(0);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [priceIntervalUsd, setPriceIntervalUsd] = useState<number>(0);
  const [initialPriceUsd, setInitialPriceUsd] = useState<number>(0);
  const [takeProfitPercent, setTakeProfitPercent] = useState<number>(0);
  const [operationType, setOperationType] = useState<'compra' | 'venda'>('compra');
  const [leverageX, setLeverageX] = useState<number>(0);

  // Hydrate local state from store
  useEffect(() => {
    const s = automationSettings?.entranceAutomation;
    if (s) {
      setEnabled(Boolean(s.isEnabled));
      setTotalInSats(Number(s.totalAmount ?? 0));
      setOrdersCount(Number(s.ordersAmount ?? 0));
      setPriceIntervalUsd(Number(s.priceInterval ?? 0));
      setInitialPriceUsd(Number(s.minPrice ?? 0));
      setTakeProfitPercent(Number(s.takeProfit ?? 0));
      setLeverageX(Number(s.leverage ?? 0));
      setOperationType(s.operationType === 'SELL' ? 'venda' : 'compra');
    }
  }, [automationSettings]);

  const handleSave = async () => {
    const id = automationSettings?._id;
    if (!id) return;
    await updateEntranceAutomation(id, {
      isEnabled: enabled,
      totalAmount: totalInSats,
      ordersAmount: ordersCount,
      priceInterval: priceIntervalUsd,
      minPrice: initialPriceUsd,
      takeProfit: takeProfitPercent,
      leverage: leverageX,
      operationType: operationType === 'venda' ? 'SELL' : 'BUY',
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

          <div className="space-y-2">
            <Label htmlFor="total-sats">Valor total (sats)</Label>
            <Input
              id="total-sats"
              type="number"
              min={0}
              step={1}
              inputMode="decimal"
              placeholder="Ex: 1000"
              value={totalInSats}
              onChange={(e) => setTotalInSats(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!enabled}
            />
          </div>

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
            <Label htmlFor="price-interval">Intervalo de preço ($)</Label>
            <Input
              id="price-interval"
              type="number"
              min={0}
              step={1}
              inputMode="decimal"
              placeholder="Ex: 100"
              value={priceIntervalUsd}
              onChange={(e) => setPriceIntervalUsd(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!enabled}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="initial-price">Preço inicial do Bitcoin ($)</Label>
            <Input
              id="initial-price"
              type="number"
              min={0}
              step={1}
              inputMode="decimal"
              placeholder="Ex: 85000"
              value={initialPriceUsd}
              onChange={(e) => setInitialPriceUsd(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!enabled}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="takeprofit">TakeProfit (%)</Label>
            <Input
              id="takeprofit"
              type="number"
              min={0}
              step={0.1}
              inputMode="decimal"
              placeholder="Ex: 1.5"
              value={takeProfitPercent}
              onChange={(e) => setTakeProfitPercent(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!enabled}
            />
          </div>

          <div className="space-y-2">
            <Label>Tipo de operação</Label>
            <Select
              value={operationType}
              onValueChange={(v: 'compra' | 'venda') => setOperationType(v)}
              disabled={!enabled}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compra">Compra</SelectItem>
                <SelectItem value="venda">Venda</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="leverage">Alavancagem (X)</Label>
            <Input
              id="leverage"
              type="number"
              min={1}
              step={1}
              inputMode="decimal"
              placeholder="Ex: 10"
              value={leverageX}
              onChange={(e) => setLeverageX(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!enabled}
            />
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
                <span>Valor total em satoshi</span>
                <span className="text-primary font-semibold">{totalInSats || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Quantidade de ordens</span>
                <span className="text-primary font-semibold">{ordersCount || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Variação de preço</span>
                <span className="text-primary font-semibold">{priceIntervalUsd || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Preço inicial</span>
                <span className="text-primary font-semibold">{initialPriceUsd || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>TakeProfit por ordem</span>
                <span className="text-primary font-semibold">{takeProfitPercent ? `${takeProfitPercent}%` : '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tipo de operação</span>
                <span className="text-primary font-semibold">{operationType === 'compra' ? 'Compra' : 'Venda'}</span>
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
