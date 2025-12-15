import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatToBrazilianCurrency } from '@/lib/formatters/currency';
import { StrategyFormState } from '../../../../../types';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

interface TravaHorizontalFormProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function TravaHorizontalForm({ values, onChange }: TravaHorizontalFormProps) {
  const source = values.selectedIntegrationType;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parâmetros da Trava calendário</CardTitle>
        <CardDescription>
          Configure os parâmetros e rolling específicos para a estratégia de Trava calendário.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="grid gap-2 ">
            <Label htmlFor="maxExpiration">Vencimento máximo</Label>
            <Select
              value={values.maxExpiration.toString()}
              onValueChange={(value) => onChange({ maxExpiration: value })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o vencimento" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                  <SelectItem value={month.toString()} key={month}>
                    {month} {month === 1 ? 'mês' : 'meses'}
                    {month === 6 && <span className="text-xs text-muted-foreground">(Recomendado)</span>}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Vencimento máximo da put comprada (meses da Deribit ou Bybit)
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="contractQuantity">Quantidade de contratos</Label>
            <div className="relative">
              <Input
                id="contractQuantity"
                inputMode="decimal"
                placeholder="Insira a quantidade de contratos"
                step={source === UserIntegrationTypeEnum.deribit ? 0.1 : 0.01}
                min={source === UserIntegrationTypeEnum.deribit ? 0.1 : 0.01}
                max={10}
                value={values.contractQuantity.toString()}
                onChange={(e) => {
                  onChange({ contractQuantity: e.target.value });
                  onChange({ maxStructuralRiskUsd: `${Number(e.target.value) * 25000}` });
                }}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                Contratos
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Quantidade em decimais (varia de 0.01 em 0.01)</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="maxStructuralRiskUsd">
              Risco estrutural máximo <span className="text-xs text-muted-foreground">($)</span>
            </Label>
            <div className="relative">
              <Input
                id="maxStructuralRiskUsd"
                inputMode="decimal"
                placeholder="Insira o valor do risco estrutural máximo"
                value={(() => {
                  const numericValue = values.maxStructuralRiskUsd;

                  // If it's already formatted (contains dots or commas), return as is
                  if (numericValue.includes('.') || numericValue.includes(',')) {
                    return numericValue;
                  }

                  // If it's a plain number, format it
                  return numericValue ? formatToBrazilianCurrency(numericValue + '00') : '';
                })()}
                onChange={(e) => {
                  const formattedValue = formatToBrazilianCurrency(e.target.value);
                  onChange({ maxStructuralRiskUsd: formattedValue });
                }}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                USD
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Limite máximo de risco estrutural em dólares americanos</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="optionType">Tipo de opção</Label>
            <Select
              value={values.optionType}
              onValueChange={(value) => onChange({ optionType: value as 'PUT' | 'CALL' })}
              disabled
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="CALL">CALL</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Defina se utilizará opções PUT ou CALL</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="maxStrikeSoldPut">
              Strike máximo da put vendida<span className="text-xs text-muted-foreground">($)</span>
            </Label>
            <div className="relative">
              <Input
                id="maxStrikeSoldPut"
                inputMode="decimal"
                placeholder="Insira o strike máximo da put vendida"
                value={(() => {
                  const numericValue = values.maxStrikeSoldPut;

                  if (numericValue.includes('.') || numericValue.includes(',')) {
                    return numericValue;
                  }

                  return numericValue ? formatToBrazilianCurrency(numericValue + '00') : '';
                })()}
                onChange={(e) => {
                  const formattedValue = formatToBrazilianCurrency(e.target.value);
                  onChange({ maxStrikeSoldPut: formattedValue });
                }}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                USD
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Preço de exercício máximo para a put vendida</p>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="onlyCurrentStrike"
                checked={values?.onlyCurrentStrike ?? false}
                onCheckedChange={(checked) => onChange({ onlyCurrentStrike: checked as boolean })}
              />
              <Label htmlFor="onlyCurrentStrike" className="text-sm font-medium">
                Apenas strike atual
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">Buscar opções apenas com o strike atual do ativo</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="minWeeksBetweenExpirations">Semanas mínimas entre vencimentos</Label>
            <div className="relative">
              <Input
                id="minWeeksBetweenExpirations"
                inputMode="numeric"
                placeholder="Insira o número de semanas mínimas entre vencimentos"
                value={values.minWeeksBetweenExpirations.toString()}
                onChange={(e) => onChange({ minWeeksBetweenExpirations: e.target.value })}
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                Semanas
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Intervalo mínimo em semanas entre diferentes vencimentos</p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50/10 border rounded-lg">
          <h4 className="text-sm font-medium text-white mb-2">Sobre a Trava calendário</h4>
          <p className="text-sm text-white/80">
            A Trava calendário é uma estratégia que envolve a compra e venda simultânea de opções do mesmo tipo (PUT ou
            CALL) com strikes diferentes, mas com o mesmo vencimento. É utilizada quando se espera baixa volatilidade no
            ativo subjacente.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
