import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StrategyFormState } from '../../../../../types';

interface TravaHorizontalFormProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function TravaHorizontalForm({ values, onChange }: TravaHorizontalFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Parâmetros da Trava Horizontal</CardTitle>
        <CardDescription>
          Configure os parâmetros e rolling específicos para a estratégia de Trava Horizontal.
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
                placeholder="0.1"
                value={values.contractQuantity.toString()}
                onChange={(e) => onChange({ contractQuantity: e.target.value })}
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
                placeholder="1000"
                value={values.maxStructuralRiskUsd.toString()}
                onChange={(e) => onChange({ maxStructuralRiskUsd: e.target.value })}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                USD
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Limite máximo de risco estrutural em dólares americanos</p>
          </div>

          {/* <div className="grid gap-2">
              <Label htmlFor="optionType">Tipo de opção</Label>
              <Select
                value={values.optionType}
                onValueChange={(value) => onChange({ optionType: value as 'PUT' | 'CALL' })}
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
            </div> */}

          <div className="grid gap-2">
            <Label htmlFor="maxStrikeSoldPut">
              Strike máximo da put vendida<span className="text-xs text-muted-foreground">($)</span>
            </Label>
            <div className="relative">
              <Input
                id="maxStrikeSoldPut"
                inputMode="decimal"
                placeholder="95000"
                value={values.maxStrikeSoldPut.toString()}
                onChange={(e) => onChange({ maxStrikeSoldPut: e.target.value })}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                USD
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Preço de exercício máximo para a put vendida</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="minWeeksBetweenExpirations">Semanas mínimas entre vencimentos</Label>
            <div className="relative">
              <Input
                id="minWeeksBetweenExpirations"
                inputMode="numeric"
                placeholder="2"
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
          <h4 className="text-sm font-medium text-white mb-2">Sobre a Trava Horizontal</h4>
          <p className="text-sm text-white/80">
            A Trava Horizontal é uma estratégia que envolve a compra e venda simultânea de opções do mesmo tipo (PUT ou
            CALL) com strikes diferentes, mas com o mesmo vencimento. É utilizada quando se espera baixa volatilidade no
            ativo subjacente.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
