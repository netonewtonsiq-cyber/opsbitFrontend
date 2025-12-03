import { Button } from '@/components/ui/button';
import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { ChevronRightIcon } from 'lucide-react';
import { toast } from 'sonner';
import StrategyCard from '../StrategyCard';
import Footer from '../Footer';

interface Step1StrategySelectionProps {
  isLoading: boolean;
  types: IOptionStrategiesTypes[];
  selectedId: string | null;
  onSelect: (type: IOptionStrategiesTypes) => void;
  goNext: () => void;
  goPrev: () => void;
}

export default function Step1StrategySelection({
  isLoading,
  types,
  selectedId,
  onSelect,
  goNext,
  goPrev,
}: Step1StrategySelectionProps) {
  const handleNext = () => {
    if (selectedId === null) {
      toast.error('Selecione um tipo de estratégia');
      return;
    }
    goNext();
  };

  return (
    <div className="relative">
      <div className="grid gap-4 pb-20">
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
      </div>
      <Footer disabled={selectedId === null} goNext={handleNext} goPrev={goPrev} />
    </div>
  );
}
