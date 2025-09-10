import { AlertCircle, ChevronLeftIcon, ChevronRightIcon, FileQuestion } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import TravaHorizontal from './TravaHorizontal';

import { Button } from '@/components/ui/button';
import { OptionStrategiesTypesEnum } from '@/types/OptionStrategiesTypes';
import { StrategyFormState } from '../../types';

interface StepParametersProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
  goNext: () => void;
  goPrev: () => void;
}

export default function StepParameters({ values, onChange, goNext, goPrev }: StepParametersProps) {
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
            Primeiro, selecione um tipo de estratégia na etapa anterior para configurar os parâmetros específicos.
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

  // Render strategy-specific forms based on the strategy slug or type
  const strategySlug = selectedStrategy?.slug;

  const renderForm = () => {
    if (strategySlug === OptionStrategiesTypesEnum.TRAVA_HORIZONTAL) {
      return <TravaHorizontal values={values} onChange={onChange} />;
    }
    return (
      <Card>
        <CardHeader>
          <CardTitle>Parâmetros da estratégia</CardTitle>
          <CardDescription>
            Configure os parâmetros para a estratégia {selectedStrategy?.name || 'selecionada'}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 mx-auto text-amber-500 mb-3" />
              <h3 className="text-lg font-medium mb-2">Formulário em desenvolvimento</h3>
              <p className="text-muted-foreground mb-4">
                O formulário de parâmetros para a estratégia <strong>{selectedStrategy?.name}</strong> ainda está sendo
                desenvolvido.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>Estratégia selecionada:</strong> {selectedStrategy?.name}
                  <br />
                  <strong>Tipo:</strong> {selectedStrategy?.slug}
                  <br />
                  <strong>Status:</strong> Formulário em desenvolvimento
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="relative">
      <div className="pb-20">
        {renderForm()}
      </div>
      <footer className="fixed bottom-0 right-0 bg-background/95 backdrop-blur-sm border-t p-4 flex items-center justify-between z-[100]" style={{ left: 'var(--sidebar-width, 280px)' }}>
        <Button variant="outline" onClick={goPrev}>
          <ChevronLeftIcon /> Voltar
        </Button>
        <Button onClick={goNext}>
          Continuar <ChevronRightIcon />
        </Button>
      </footer>
    </div>
  );
}
