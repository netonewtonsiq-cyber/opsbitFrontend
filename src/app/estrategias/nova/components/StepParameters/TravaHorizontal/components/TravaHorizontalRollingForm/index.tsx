import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { StrategyFormState } from '../../../../../types';

interface TravaHorizontalRollingFormProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function TravaHorizontalRollingForm({ values, onChange }: TravaHorizontalRollingFormProps) {
  // Get rolling data from flat structure
  const rollingData = values.rolling;

  const updateRollingData = (updates: Partial<typeof rollingData>) => {
    onChange({
      rolling: {
        ...rollingData,
        ...updates,
      },
    });
  };

  const isManualMode = rollingData.mode === 'MANUAL';
  const isPartial = rollingData.isPartial;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuração de Rolling - Trava calendário</CardTitle>
        <CardDescription>
          Configure as regras de rolling específicas para a estratégia de Trava calendário.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Mode Selection - Always shown */}
          <div className="grid gap-2">
            <Label htmlFor="rollingMode">Modo de rolling</Label>
            <Select
              value={rollingData.mode}
              onValueChange={(value) => updateRollingData({ mode: value as 'AUTOMATIC' | 'MANUAL' })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o modo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AUTOMATIC">Automático</SelectItem>
                <SelectItem value="MANUAL">Manual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Send Message - Always shown */}
          <div className="grid gap-2">
            <div className="flex items-center space-x-2">
              <Switch
                id="sendMessage"
                checked={rollingData.sendMessage}
                onCheckedChange={(checked) => updateRollingData({ sendMessage: checked })}
              />
              <Label htmlFor="sendMessage">Enviar mensagem</Label>
            </div>
            <p className="text-xs text-muted-foreground">Receber notificações sobre operações de rolling</p>
          </div>

          {/* Show these fields only if mode is NOT MANUAL */}
          {!isManualMode && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="rollingValueUsd">
                  Valor USD <span className="text-xs text-muted-foreground">($)</span>
                </Label>
                <div className="relative">
                  <Input
                    id="rollingValueUsd"
                    inputMode="decimal"
                    placeholder="100"
                    value={rollingData.valueUsd?.toString() || ''}
                    onChange={(e) => updateRollingData({ valueUsd: parseFloat(e.target.value) || 0 })}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    USD
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">Valor em dólares para o rolling da estratégia</p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="minDaysBeforeExpiration">Dias mínimos antes do vencimento</Label>
                <div className="relative">
                  <Input
                    id="minDaysBeforeExpiration"
                    inputMode="numeric"
                    placeholder="7"
                    value={rollingData.minDaysBeforeExpiration?.toString() || ''}
                    onChange={(e) => updateRollingData({ minDaysBeforeExpiration: parseInt(e.target.value) || 0 })}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    Dias
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Quantos dias antes do vencimento executar o rolling</p>
              </div>

              {/* <div className="grid gap-2">
                <Label htmlFor="rollingFrequency">Frequência</Label>
                <Select
                  value={rollingData.frequency || ''}
                  onValueChange={(value) =>
                    updateRollingData({ frequency: value as 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione a frequência" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DAILY">Diário</SelectItem>
                    <SelectItem value="WEEKLY">Semanal</SelectItem>
                    <SelectItem value="BIWEEKLY">Quinzenal</SelectItem>
                    <SelectItem value="MONTHLY">Mensal</SelectItem>
                  </SelectContent>
                </Select>
              </div> */}

              <div className="col-span-2 grid grid-cols-2 gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isPartial"
                      checked={rollingData.isPartial}
                      onCheckedChange={(checked) => updateRollingData({ isPartial: checked })}
                      disabled
                    />
                    <Label htmlFor="isPartial">Rolling parcial</Label>
                  </div>
                  <p className="text-xs text-muted-foreground">Permitir rolling de apenas parte da posição</p>
                </div>

                {/* Show partial percentage if isPartial is true */}
                {isPartial && (
                  <div className="grid gap-2">
                    <Label htmlFor="partialPercentage">Percentual parcial (%)</Label>
                    <Input
                      id="partialPercentage"
                      inputMode="numeric"
                      placeholder="50"
                      min={0}
                      max={100}
                      value={rollingData.partialPercentage?.toString() || ''}
                      onChange={(e) => updateRollingData({ partialPercentage: parseFloat(e.target.value) || 0 })}
                    />
                    <p className="text-xs text-muted-foreground">Percentual da posição para rolling parcial (0-100%)</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="mt-6 p-4 bg-blue-50/10 border rounded-lg">
          <h4 className="text-sm font-medium text-white mb-2">Rolling para Trava calendário</h4>
          <p className="text-sm text-white/80">
            {isManualMode
              ? 'No modo manual, você será notificado sobre oportunidades de rolling, mas precisará confirmar cada operação manualmente.'
              : 'O rolling automático permite capturar de forma sistemática os prêmios de rolagem, ajustando-se às variações do mercado e garantindo a continuidade da estratégia. Os parâmetros podem ser configurados de acordo com o perfil de risco e as metas de rentabilidade do investidor, assegurando maior eficiência operacional e disciplina na execução.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
