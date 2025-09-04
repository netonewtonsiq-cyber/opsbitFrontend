import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StrategyFormState } from '../../types';

interface StepSummaryProps {
  values: StrategyFormState;
}

export default function StepSummary({ values }: StepSummaryProps) {
  const selectedType = values.selectedType;
  const strategyLabel = selectedType?.name || '—';

  const formatRollingMode = (mode?: string) => {
    return mode === 'AUTOMATIC' ? 'Automático' : mode === 'MANUAL' ? 'Manual' : '—';
  };

  const formatRollingFrequency = (frequency?: string) => {
    const frequencies = {
      DAILY: 'Diário',
      WEEKLY: 'Semanal',
      BIWEEKLY: 'Quinzenal',
      MONTHLY: 'Mensal',
    };
    return frequencies[frequency as keyof typeof frequencies] || '—';
  };

  const formatMonths = (months?: number | string) => {
    months = parseInt(months as string) || 0;
    if (!months) return '—';
    return `${months} ${months === 1 ? 'mês' : 'meses'}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumo</CardTitle>
        <CardDescription>Revise todos os detalhes antes de criar a estratégia.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Estratégia */}
          <div>
            <h4 className="font-bold mb-3">Estratégia</h4>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs">Tipo</dt>
                <dd className="font-medium">{strategyLabel}</dd>
              </div>
            </dl>
          </div>
          {/* Parâmetros principais - Only show for TRAVA_HORIZONTAL */}
          {values.selectedType?.name === 'TRAVA_HORIZONTAL' && (
            <div>
              <h4 className="font-bold mb-3">Parâmetros principais</h4>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground text-xs">Vencimento máximo</dt>
                  <dd className="font-medium">{formatMonths(values.maxExpiration)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Quantidade de contratos</dt>
                  <dd className="font-medium">{values.contractQuantity || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Risco estrutural máximo</dt>
                  <dd className="font-medium">
                    {values.maxStructuralRiskUsd ? `$${values.maxStructuralRiskUsd}` : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Tipo de opção</dt>
                  <dd className="font-medium">{values.optionType || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Strike máximo da put vendida</dt>
                  <dd className="font-medium">{values.maxStrikeSoldPut || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Semanas mínimas entre vencimentos</dt>
                  <dd className="font-medium">{values.minWeeksBetweenExpirations || '—'}</dd>
                </div>
              </dl>
            </div>
          )}
          {/* Configuração de Rolling */}
          <div>
            <h4 className="font-bold mb-3">Configuração de Rolling</h4>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs">Modo</dt>
                <dd className="font-medium">{formatRollingMode(values.rolling.mode)}</dd>
              </div>
              {values.rolling.mode !== 'MANUAL' && (
                <>
                  <div>
                    <dt className="text-muted-foreground text-xs">Frequência</dt>
                    <dd className="font-medium">{formatRollingFrequency(values.rolling.frequency)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Valor USD</dt>
                    <dd className="font-medium">{values.rolling.valueUsd ? `$${values.rolling.valueUsd}` : '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Dias mínimos antes do vencimento</dt>
                    <dd className="font-medium">{values.rolling.minDaysBeforeExpiration || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-xs">Rolling parcial</dt>
                    <dd className="font-medium">{values.rolling.isPartial ? 'Sim' : 'Não'}</dd>
                  </div>
                  {values.rolling.isPartial && values.rolling.partialPercentage && (
                    <div>
                      <dt className="text-muted-foreground text-xs">Percentual parcial</dt>
                      <dd className="font-medium">{values.rolling.partialPercentage}%</dd>
                    </div>
                  )}
                </>
              )}
              <div>
                <dt className="text-muted-foreground text-xs">Enviar mensagem</dt>
                <dd className="font-medium">{values.rolling.sendMessage ? 'Sim' : 'Não'}</dd>
              </div>
            </dl>
          </div>
          {/* Opções Selecionadas */}
          <div>
            <h4 className="font-bold mb-3">Opções Selecionadas</h4>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs">Integração selecionada</dt>
                <dd className="font-medium">
                  {values.selectedOptions.selectedIntegrationId ? 'Configurada' : 'Não selecionada'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">Opção Short</dt>
                <dd className="font-medium">
                  {values.selectedOptions.shortOptionId ? 'Selecionada' : 'Não selecionada'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">Opção Long</dt>
                <dd className="font-medium">
                  {values.selectedOptions.longOptionId ? 'Selecionada' : 'Não selecionada'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">Status das opções</dt>
                <dd className="font-medium">
                  {values.selectedOptions.shortOptionId && values.selectedOptions.longOptionId
                    ? 'Par de opções configurado'
                    : 'Nenhum par selecionado'}
                </dd>
              </div>
            </dl>
          </div>
          opa
        </div>
      </CardContent>
    </Card>
  );
}
