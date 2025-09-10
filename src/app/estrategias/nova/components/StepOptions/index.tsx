import { Button } from '@/components/ui/button';
import { IIntegrationTypes } from '@/types/IntegrationTypes';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { StrategyFormState } from '../../types';
import IntegrationSelect from './components/IntegrationSelect';
import OptionSelect from './components/OptionSelect';

interface StepOptionsProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
  goNext: () => void;
  goPrev: () => void;
}

export default function StepOptions({ values, onChange, goNext, goPrev }: StepOptionsProps) {
  const handleIntegrationSelect = (payload: {
    integrationId: string;
    integrationType: IIntegrationTypes | undefined;
  }) => {
    const { integrationId } = payload;

    // Update selectedIntegrationId in flat structure
    onChange({
      selectedPair: integrationId === 'ALL' ? {} : values.selectedPair,
      selectedIntegrationId: integrationId === 'ALL' ? null : integrationId,
    });
  };

  return (
    <div className="relative">
      <div className="space-y-6 pb-20">
        <IntegrationSelect
          selectedIntegrationId={values.selectedIntegrationId || 'ALL'}
          onChange={handleIntegrationSelect}
        />

        <OptionSelect values={values} onChange={onChange} />
      </div>

      <footer className="fixed bottom-0 right-0 bg-background/95 backdrop-blur-sm border-t p-4 flex items-center justify-between z-[100]" style={{ left: 'var(--sidebar-width, 280px)' }}>
        <Button variant="outline" onClick={goPrev}>
          <ChevronLeftIcon /> Voltar
        </Button>
        <Button
          onClick={goNext}
          disabled={!values?.selectedPair || !values?.selectedIntegrationId || values?.selectedIntegrationId === 'ALL'}
        >
          Continuar <ChevronRightIcon />
        </Button>
      </footer>
    </div>
  );
}
