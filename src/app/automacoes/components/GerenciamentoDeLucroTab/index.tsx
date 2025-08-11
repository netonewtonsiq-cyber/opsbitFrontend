'use client';

import { useEffect, useState } from 'react';

import { Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';

export default function GerenciamentoDeLucroTab() {
  const { automationSettings, isLoading, updateTakeProfit, updateStopGain } = useAutomationSettingsStore();

  // TakeProfit
  const [takeProfitEnabled, setTakeProfitEnabled] = useState<boolean>(false);
  const [takeProfitPercent, setTakeProfitPercent] = useState<number>(0);

  // StopGain
  const [stopGainEnabled, setStopGainEnabled] = useState<boolean>(false);
  const [stopGainPercent, setStopGainPercent] = useState<number>(0);
  const [stopGainIntervalUsd, setStopGainIntervalUsd] = useState<number>(0);

  // Hydrate local state from store
  useEffect(() => {
    const tp = automationSettings?.takeProfit;
    const sg = automationSettings?.stopGain;
    if (tp) {
      setTakeProfitEnabled(Boolean(tp.isEnabled));
      setTakeProfitPercent(Number(tp.takeProfit ?? 0));
    }
    if (sg) {
      setStopGainEnabled(Boolean(sg.isEnabled));
      setStopGainPercent(Number(sg.stopGain ?? 0));
      setStopGainIntervalUsd(Number(sg.interval ?? 0));
    }
  }, [automationSettings]);

  const handleSaveTakeProfit = async () => {
    const id = automationSettings?._id;
    if (!id) return;
    await updateTakeProfit(id, {
      isEnabled: takeProfitEnabled,
      takeProfit: takeProfitPercent,
    });
  };

  const handleSaveStopGain = async () => {
    const id = automationSettings?._id;
    if (!id) return;
    await updateStopGain(id, {
      isEnabled: stopGainEnabled,
      stopGain: stopGainPercent,
      interval: stopGainIntervalUsd,
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Center: Gerenciamento de Lucro Form */}
      <Card className="lg:col-span-6 col-span-12">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Gerenciamento de Lucro</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* TakeProfit */}
          <div className="rounded-md border">
            <div className="flex items-center justify-between p-3 rounded-t-md bg-muted/40">
              <span className="font-medium">Ativar / Desativar TakeProfit</span>
              <Switch
                checked={takeProfitEnabled}
                onCheckedChange={(v: boolean) => setTakeProfitEnabled(Boolean(v))}
                aria-label="Ativar/Desativar TakeProfit"
              />
            </div>

            <div className="space-y-2 p-4">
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
                disabled={!takeProfitEnabled}
              />

              <div className="pt-2">
                <Button
                  onClick={handleSaveTakeProfit}
                  className="w-full rounded-[0.5rem]"
                  disabled={!takeProfitEnabled || isLoading || !automationSettings?._id}
                >
                  <Save className="w-4 h-4" />
                  Salvar configurações
                </Button>
              </div>
            </div>
          </div>

          {/* StopGain */}
          <div className="rounded-md border">
            <div className="flex items-center justify-between p-3 rounded-t-md bg-primary/70 text-primary-foreground">
              <span className="font-medium">Ativar / Desativar StopGain</span>
              <Switch
                checked={stopGainEnabled}
                onCheckedChange={(v: boolean) => setStopGainEnabled(Boolean(v))}
                aria-label="Ativar/Desativar StopGain"
              />
            </div>

            <div className="space-y-4 p-4">
              <div className="space-y-2">
                <Label htmlFor="stopgain">StopGain (%)</Label>
                <Input
                  id="stopgain"
                  type="number"
                  min={0}
                  step={0.1}
                  inputMode="decimal"
                  value={stopGainPercent}
                  onChange={(e) => setStopGainPercent(Number(e.target.value))}
                  className="bg-muted/20"
                  disabled={!stopGainEnabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="interval-usd">Intervalo ($)</Label>
                <Input
                  id="interval-usd"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="decimal"
                  value={stopGainIntervalUsd}
                  onChange={(e) => setStopGainIntervalUsd(Number(e.target.value))}
                  className="bg-muted/20"
                  disabled={!stopGainEnabled}
                />
              </div>

              <div className="pt-2">
                <Button
                  onClick={handleSaveStopGain}
                  className="w-full rounded-[0.5rem]"
                  disabled={!stopGainEnabled || isLoading || !automationSettings?._id}
                >
                  <Save className="w-4 h-4" />
                  Salvar configurações
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Right: Relatório de Automações */}
      <Card className="lg:col-span-6 col-span-12">
        <CardHeader>
          <CardTitle className="text-lg">Relatório de Automações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="font-semibold mb-2">TakeProfit</div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span>Status</span>
                <span className="text-primary font-semibold">{takeProfitEnabled ? 'Ativo' : 'Inativo'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Percentual</span>
                <span className="text-primary font-semibold">{takeProfitPercent || '-'}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="font-semibold mb-2">StopGain</div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span>Status</span>
                <span className="text-primary font-semibold">{stopGainEnabled ? 'Ativo' : 'Inativo'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Percentual</span>
                <span className="text-primary font-semibold">{stopGainPercent || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Intervalo ($)</span>
                <span className="text-primary font-semibold">{stopGainIntervalUsd || '-'}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
