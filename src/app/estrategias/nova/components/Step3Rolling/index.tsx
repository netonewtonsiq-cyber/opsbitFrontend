import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { OptionStrategiesTypesEnum } from '@/types/OptionStrategiesTypes';
import { AlertCircle, FileQuestion } from 'lucide-react';
import { StrategyFormState } from '../../types';
import StraddleRollingForm from './StraddleRollingForm';
import TravaAltaRollingForm from './TravaAltaRollingForm';
import TravaHorizontalRollingForm from './TravaHorizontalRollingForm';

interface Step3RollingProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function Step3Rolling({ values, onChange }: Step3RollingProps) {
  // Find the selected strategy type
  const selectedStrategy = values.selectedType;

  // If no strategy is selected, show selection prompt
  if (!values.selectedType?._id) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileQuestion className="h-5 w-5" />
            Selecione uma estratégia
          </CardTitle>
          <CardDescription>
            Primeiro, selecione um tipo de estratégia na etapa anterior para configurar o rolling específico.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Volte à etapa anterior e escolha uma estratégia para continuar.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Render strategy-specific rolling forms based on the strategy slug or type
  const strategySlug = selectedStrategy?.slug;
  const strategyName = selectedStrategy?.name;

  // Check if this is a Trava Horizontal strategy
  if (
    strategySlug === OptionStrategiesTypesEnum.TRAVA_HORIZONTAL ||
    strategyName?.toLowerCase().includes('horizontal') ||
    strategyName?.toLowerCase().includes('trava horizontal')
  ) {
    return <TravaHorizontalRollingForm values={values} onChange={onChange} />;
  }

  // Check if this is a Trava Alta strategy
  if (
    strategySlug === OptionStrategiesTypesEnum.TRAVA_ALTA ||
    strategyName?.toLowerCase().includes('trava de alta') ||
    strategyName?.toLowerCase().includes('trava alta') ||
    strategyName?.toLowerCase().includes('bull call')
  ) {
    return <TravaAltaRollingForm values={values} onChange={onChange} />;
  }

  // Check if this is a Trava Baixa strategy - use same form as Trava Alta since they have same structure
  if (
    strategySlug === OptionStrategiesTypesEnum.TRAVA_BAIXA ||
    strategyName?.toLowerCase().includes('trava de baixa') ||
    strategyName?.toLowerCase().includes('trava baixa') ||
    strategyName?.toLowerCase().includes('bear put')
  ) {
    return <TravaAltaRollingForm values={values} onChange={onChange} />;
  }

  // Check if this is a Straddle strategy
  if (
    strategySlug === OptionStrategiesTypesEnum.STRADDLE ||
    strategySlug === OptionStrategiesTypesEnum.LONG_STRADDLE ||
    strategySlug === OptionStrategiesTypesEnum.SHORT_STRADDLE ||
    strategyName?.toLowerCase().includes('straddle')
  ) {
    return <StraddleRollingForm values={values} onChange={onChange} />;
  }

  // For other strategy types, show a placeholder form
  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuração de Rolling</CardTitle>
        <CardDescription>
          Configure as regras de rolling para a estratégia {selectedStrategy?.name || 'selecionada'}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-amber-500 mb-3" />
            <h3 className="text-lg font-medium mb-2">Formulário em desenvolvimento</h3>
            <p className="text-muted-foreground mb-4">
              O formulário de rolling para a estratégia <strong>{selectedStrategy?.name}</strong> ainda está sendo
              desenvolvido.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>Estratégia selecionada:</strong> {selectedStrategy?.name}
                <br />
                <strong>Tipo:</strong> {selectedStrategy?.slug}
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
