import { Button } from '@/components/ui/button';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

interface I {
  disabled?: boolean;
  goNext?: () => void;
  goPrev?: () => void;
}

export default function Footer({ disabled = false, goNext, goPrev }: I) {
  return (
    <footer className="fixed bottom-0 right-0 bg-background/95 backdrop-blur-sm border-t p-4 flex items-center justify-between z-[100]" style={{ left: 'var(--sidebar-width, 280px)' }}>
        {goPrev ? (
            <Button variant="outline" onClick={goPrev}>
                <ChevronLeftIcon /> Voltar
            </Button>
        ) : <div></div>}
        {goNext ? (
            <Button onClick={goNext} disabled={disabled}>
                Continuar <ChevronRightIcon />
            </Button>
        ) : <div></div>}
    </footer>
  );
}
