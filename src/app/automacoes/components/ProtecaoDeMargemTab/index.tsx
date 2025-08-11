'use client';

import { useEffect, useState } from 'react';

import { Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';

export default function ProtecaoDeMargemTab() {
  const { automationSettings, isLoading, updateMarginProtection } = useAutomationSettingsStore();

  // Local editable state, hydrated from store
  const [marginEnabled, setMarginEnabled] = useState<boolean>(false);
  const [monitorDistance, setMonitorDistance] = useState<number>(0);
  const [newLiqDistance, setNewLiqDistance] = useState<number>(0);

  // Hydrate when store data changes
  useEffect(() => {
    const s = automationSettings?.marginProtection;
    if (s) {
      setMarginEnabled(Boolean(s.isEnabled));
      setMonitorDistance(Number(s.monitoringDistance ?? 0));
      setNewLiqDistance(Number(s.newSettlementDistance ?? 0));
    }
  }, [automationSettings]);

  const handleSave = async () => {
    const id = automationSettings?._id;
    if (!id) return;
    await updateMarginProtection(id, {
      isEnabled: marginEnabled,
      monitoringDistance: monitorDistance,
      newSettlementDistance: newLiqDistance,
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Center: Proteção de Margem Form */}
      <Card className="lg:col-span-6 col-span-12">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Proteção de Margem</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-md bg-primary/10">
            <span className="font-medium">Ativar / Desativar</span>
            <Switch
              checked={marginEnabled}
              onCheckedChange={(v: boolean) => setMarginEnabled(Boolean(v))}
              aria-label="Ativar/Desativar proteção de margem"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="monitor-distance">Distância de monitoramento (%)</Label>
            <Input
              id="monitor-distance"
              type="number"
              min={0}
              step={0.1}
              value={monitorDistance}
              onChange={(e) => setMonitorDistance(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!marginEnabled}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-liq-distance">Nova distância de liquidação (%)</Label>
            <Input
              id="new-liq-distance"
              type="number"
              min={0}
              step={0.1}
              value={newLiqDistance}
              onChange={(e) => setNewLiqDistance(Number(e.target.value))}
              className="bg-muted/20"
              disabled={!marginEnabled}
            />
          </div>

          <div className="pt-2">
            <Button
              onClick={handleSave}
              className="w-full bg-primary hover:bg-primary/90 rounded-[0.5rem]"
              disabled={isLoading || !automationSettings?._id}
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
          <CardTitle className="text-lg">Proteção de Margem</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span>Distância de ativação</span>
                <span className="text-primary font-semibold">{monitorDistance}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Nova distância de liquidação</span>
                <span className="text-primary font-semibold">{newLiqDistance}%</span>
              </div>
            </div>
            <div className="mt-3 rounded-md border bg-muted/10 p-3 text-sm text-muted-foreground">
              Nesta configuração, quando o preço do Bitcoin chegar na distância de
              <span className="font-semibold text-primary"> {monitorDistance}% </span>
              do preço de liquidação, o bot irá automaticamente aumentar a distância de liquidação para
              <span className="font-semibold text-primary"> {newLiqDistance}%</span>, deixando a liquidação mais
              distante.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
