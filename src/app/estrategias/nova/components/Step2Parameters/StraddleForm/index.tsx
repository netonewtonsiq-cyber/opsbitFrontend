import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { StrategyFormState } from '../../../types';

interface StraddleFormProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function StraddleForm({ values, onChange }: StraddleFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Parâmetros do Straddle</CardTitle>
        <CardDescription>
          Configure os parâmetros específicos para a estratégia de Straddle (Long ou Short).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="straddleType">Tipo de Straddle</Label>
            <Select
              value={values.optionType}
              onValueChange={(value) => onChange({ optionType: value as 'PUT' | 'CALL' | '' })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LONG">Long Straddle</SelectItem>
                <SelectItem value="SHORT">Short Straddle</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Long Straddle = Compra PUT e CALL | Short Straddle = Vende PUT e CALL
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="strike">Strike (ATM)</Label>
            <Input
              id="strike"
              inputMode="decimal"
              placeholder="92000"
              value={values.maxStrikeSoldPut}
              onChange={(e) => onChange({ maxStrikeSoldPut: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Strike das opções (geralmente at-the-money)</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="expiration">Vencimento</Label>
            <Select value={values.maxExpiration} onValueChange={(value) => onChange({ maxExpiration: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o vencimento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1W">1 Semana</SelectItem>
                <SelectItem value="2W">2 Semanas</SelectItem>
                <SelectItem value="1M">1 Mês</SelectItem>
                <SelectItem value="2M">2 Meses</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Vencimento das opções PUT e CALL</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="quantity">Quantidade de contratos</Label>
            <Input
              id="quantity"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.01"
              value={values.contractQuantity}
              onChange={(e) => onChange({ contractQuantity: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Quantidade igual de contratos PUT e CALL</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="maxLoss">Perda máxima (USD)</Label>
            <Input
              id="maxLoss"
              inputMode="decimal"
              placeholder="1000"
              value={values.maxStructuralRiskUsd}
              onChange={(e) => onChange({ maxStructuralRiskUsd: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Limite máximo de perda acceptable</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="volatilityTarget">Volatilidade alvo (%)</Label>
            <Input
              id="volatilityTarget"
              inputMode="decimal"
              placeholder="25"
              value={values.minWeeksBetweenExpirations}
              onChange={(e) => onChange({ minWeeksBetweenExpirations: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Volatilidade implícita esperada para a estratégia</p>
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <div className="flex items-center space-x-2">
              <Switch
                id="autoClose"
                checked={values.rolling.sendMessage}
                onCheckedChange={(checked) =>
                  onChange({
                    rolling: { ...values.rolling, sendMessage: checked },
                  })
                }
              />
              <Label htmlFor="autoClose">Fechamento automático</Label>
            </div>
            <p className="text-xs text-muted-foreground">Fechar automaticamente quando atingir 50% do lucro máximo</p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <h4 className="text-sm font-medium text-purple-900 mb-2">Sobre o Straddle</h4>
          <p className="text-sm text-purple-800">
            O Straddle envolve a compra (Long) ou venda (Short) simultânea de uma PUT e uma CALL com o mesmo strike e
            vencimento. Long Straddle lucra com alta volatilidade, enquanto Short Straddle lucra com baixa volatilidade.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
