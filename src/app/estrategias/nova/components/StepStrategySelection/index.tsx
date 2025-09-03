import { Button } from '@/components/ui/button';
import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { ChevronRightIcon } from 'lucide-react';
import { toast } from 'sonner';
import StrategyCard from '../StrategyCard';

interface Step1StrategySelectionProps {
  isLoading: boolean;
  types: IOptionStrategiesTypes[];
  selectedId: string | null;
  onSelect: (type: IOptionStrategiesTypes) => void;
  goNext: () => void;
}

export default function Step1StrategySelection({
  isLoading,
  types,
  selectedId,
  onSelect,
  goNext,
}: Step1StrategySelectionProps) {
  const handleNext = () => {
    if (selectedId === null) {
      toast.error('Selecione um tipo de estratégia');
      return;
    }
    goNext();
  };

  return (
    <div className="grid gap-4">
      <p className="text-muted-foreground text-sm">Escolha o tipo de estratégia:</p>

      {isLoading ? (
        <div className="text-sm text-muted-foreground py-6">Carregando tipos de estratégias...</div>
      ) : types.length === 0 ? (
        <div className="text-sm text-muted-foreground py-6">Nenhum tipo de estratégia disponível.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {types.map((t) => (
            <StrategyCard
              key={t._id || t.slug || t.name}
              title={t.name}
              iconUrl={t.icon}
              shortDescription={t.shortDescription || '—'}
              longDescription={t.longDescription || t.shortDescription || '—'}
              isLaunchingSoon={!!t.isLaunchingSoon}
              selected={selectedId === t._id}
              onClick={() => {
                if (!t.isLaunchingSoon && t._id) onSelect(t);
              }}
            />
          ))}
        </div>
      )}

      <footer className="mt-8 flex items-center justify-end">
        <Button onClick={handleNext} disabled={selectedId === null}>
          Continuar <ChevronRightIcon />
        </Button>
      </footer>
    </div>
  );
}
