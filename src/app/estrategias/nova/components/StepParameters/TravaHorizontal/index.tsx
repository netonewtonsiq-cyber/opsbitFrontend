import { StrategyFormState } from '../../../types';
import TravaHorizontalForm from './components/TravaHorizontalForm';
import TravaHorizontalRollingForm from './components/TravaHorizontalRollingForm';

interface TravaHorizontalProps {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}

export default function TravaHorizontal({ values, onChange }: TravaHorizontalProps) {
  return (
    <div className="space-y-6 gap-4">
      <TravaHorizontalForm values={values} onChange={onChange} />

      <TravaHorizontalRollingForm values={values} onChange={onChange} />
    </div>
  );
}
