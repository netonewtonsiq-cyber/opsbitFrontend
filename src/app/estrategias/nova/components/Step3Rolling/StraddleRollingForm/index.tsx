import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import { StrategyFormState } from '../../../types';

interface StraddleRollingFormProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function StraddleRollingForm({ values, onChange }: StraddleRollingFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuração de Rolling - Straddle</CardTitle>
        <CardDescription>Configure as regras de rolling específicas para estratégias Straddle.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-amber-500 mb-3" />
            <h3 className="text-lg font-medium mb-2">Formulário em desenvolvimento</h3>
            <p className="text-muted-foreground mb-4">
              O formulário de rolling para estratégias <strong>Straddle</strong> ainda está sendo desenvolvido.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>Estratégia:</strong> Straddle (Long/Short)
                <br />
                <strong>Status:</strong> Formulário de rolling em desenvolvimento
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
