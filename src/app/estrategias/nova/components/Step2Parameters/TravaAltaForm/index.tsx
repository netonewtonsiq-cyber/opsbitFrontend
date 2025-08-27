import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StrategyFormState } from '../../../types';

interface TravaAltaFormProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function TravaAltaForm({ values, onChange }: TravaAltaFormProps) {
  // For TRAVA_ALTA, we only have rolling and selectedOptions, no specific parameters
  // This form can be simplified or show a message that this strategy doesn't have specific parameters

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parâmetros da Trava de Alta</CardTitle>
        <CardDescription>
          A estratégia de Trava de Alta será configurada através das opções selecionadas e configuração de rolling.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="p-3 rounded-full bg-green-100 w-fit mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">Estratégia Configurada</h3>
            <p className="text-muted-foreground mb-4">
              A Trava de Alta não possui parâmetros específicos nesta etapa. Continue para configurar o rolling e
              selecionar as opções.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800">
                <strong>Próximos passos:</strong>
                <br />
                1. Configure as regras de rolling
                <br />
                2. Selecione o par de opções adequado
                <br />
                3. Revise e confirme a estratégia
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h4 className="text-sm font-medium text-green-900 mb-2">Sobre a Trava de Alta</h4>
          <p className="text-sm text-green-800">
            A Trava de Alta (Bull Call Spread) é uma estratégia moderadamente otimista que envolve a compra de uma call
            com strike menor e a venda de uma call com strike maior, ambas com o mesmo vencimento. Lucra quando o preço
            do ativo sobe moderadamente.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
