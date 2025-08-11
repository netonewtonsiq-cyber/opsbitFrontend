'use client';

import { useState } from 'react';

import { Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export default function ProtecaoDeMargemTab() {
  // Proteção de Margem state
  const [marginEnabled, setMarginEnabled] = useState<boolean>(true);
  const [monitorDistance, setMonitorDistance] = useState<number>(8);
  const [newLiqDistance, setNewLiqDistance] = useState<number>(10);

  const handleSave = () => {
    // Placeholder save. Integration will be added later via API layer
    // Intentionally no side effects besides optimistic UI
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Center: Proteção de Margem Form */}
      <Card className="md:col-span-9">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Proteção de Margem</CardTitle>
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
            />
          </div>

          <div className="pt-2">
            <Button onClick={handleSave} className="w-full bg-primary hover:bg-primary/90 rounded-[0.5rem]">
              <Save className="w-4 h-4" />
              Salvar configurações
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Right: Relatório de Automações */}
      <Card className="md:col-span-3">
        <CardHeader>
          <CardTitle className="text-lg">Relatório de Automações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="font-semibold mb-2">Proteção de Margem</div>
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
