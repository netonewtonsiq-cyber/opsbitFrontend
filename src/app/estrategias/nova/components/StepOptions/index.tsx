import { StrategyFormState } from '../../types';
import OptionSelect from './components/OptionSelect';
import Footer from '../Footer';

interface StepOptionsProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
  goNext: () => void;
  goPrev: () => void;
}

export default function StepOptions({ values, onChange, goNext, goPrev }: StepOptionsProps) {
  return (
    <div className="relative">
      <div className="space-y-6 pb-20">
        <OptionSelect values={values} onChange={onChange} />
      </div>
      <Footer
        disabled={!values?.selectedPair || !values?.selectedIntegrationId || values?.selectedIntegrationId === 'ALL'}
        goNext={goNext}
        goPrev={goPrev}
      />
    </div>
  );
}
