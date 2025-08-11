'use client';

import { useEffect, useState } from 'react';

import { Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';

export default function AlertaDePrecoTab() {
  const { automationSettings, isLoading, updatePriceAlert } = useAutomationSettingsStore();

  // Local editable state, hydrated from store
  const [alertEnabled, setAlertEnabled] = useState<boolean>(false);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [intervalMinutes, setIntervalMinutes] = useState<number>(0);

  // Hydrate when store data changes
  useEffect(() => {
    const s = automationSettings?.priceAlert;
    if (s) {
      setAlertEnabled(Boolean(s.isEnabled));
      setMinPrice(Number(s.minPrice ?? 0));
      setMaxPrice(Number(s.maxPrice ?? 0));
      setIntervalMinutes(Number(s.intervalOfAlert ?? 0) / 60);
    }
  }, [automationSettings]);

  const handleSave = async () => {
    const id = automationSettings?._id;
    if (!id) return;
    await updatePriceAlert(id, {
      isEnabled: alertEnabled,
      minPrice,
      maxPrice,
      intervalOfAlert: Math.round(intervalMinutes * 60),
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Center: Alerta de Preço Form */}
      <Card className="lg:col-span-6 col-span-12">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Alerta de Preço</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-md bg-primary/10">
            <span className="font-medium">Ativar / Desativar</span>
            <Switch
              checked={alertEnabled}
              onCheckedChange={(v: boolean) => setAlertEnabled(Boolean(v))}
              aria-label="Ativar/Desativar alerta de preço"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="min-price">Preço mínimo ($)</Label>
            <Input
              id="min-price"
              type="number"
              min={0}
              step={1}
              inputMode="decimal"
              placeholder="Ex: 85000"
              value={minPrice}
              onChange={(e) => setMinPrice(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!alertEnabled}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="max-price">Preço máximo ($)</Label>
            <Input
              id="max-price"
              type="number"
              min={0}
              step={1}
              inputMode="decimal"
              placeholder="Ex: 87000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!alertEnabled}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="alert-interval">Intervalo de alerta (min)</Label>
            <Input
              id="alert-interval"
              type="number"
              min={0}
              step={0.5}
              inputMode="decimal"
              placeholder="Ex: 3.5"
              value={intervalMinutes}
              onChange={(e) => setIntervalMinutes(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!alertEnabled}
            />
          </div>

          <div className="pt-2">
            <Button
              onClick={handleSave}
              className="w-full rounded-[0.5rem]"
              disabled={!alertEnabled || isLoading || !automationSettings?._id}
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
          <CardTitle className="text-lg">Alerta de Preço</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span>Status</span>
                <span className="text-primary font-semibold">{alertEnabled ? 'Ativo' : 'Inativo'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Preço mínimo</span>
                <span className="text-primary font-semibold">{minPrice || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Preço máximo</span>
                <span className="text-primary font-semibold">{maxPrice || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Intervalo (min)</span>
                <span className="text-primary font-semibold">{intervalMinutes || '-'}</span>
              </div>
            </div>
            <div className="mt-3 rounded-md border bg-muted/10 p-3 text-sm text-muted-foreground">
              Quando ativo, você será notificado quando o preço do Bitcoin sair do intervalo configurado entre o mínimo
              e o máximo, respeitando o intervalo de tempo definido.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
