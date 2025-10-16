'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CheckCircle, Gift } from 'lucide-react';

interface TrialWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  trialDays: number;
  onContinue: () => void;
}

export default function TrialWelcomeModal({ isOpen, onClose, trialDays, onContinue }: TrialWelcomeModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <Gift className="h-8 w-8 text-green-600" />
          </div>
          <DialogTitle className="text-2xl font-bold text-green-500 text-center">Parabéns! 🎉</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-center">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-white">Você ganhou {trialDays} dias de trial!</h3>
            <p className="text-sm text-gray-300">
              Agora você pode explorar todas as funcionalidades da plataforma gratuitamente.
            </p>
          </div>

          <div className="rounded-lg bg-green-50 p-4">
            <div className="flex items-center justify-center gap-2 text-green-800">
              <span className="text-sm font-medium">
                Seu trial está ativo e
                <br /> você pode começar a usar agora!
              </span>
            </div>
          </div>

          <div className="space-y-2 text-left">
            <h4 className="font-medium text-gray-300">O que você pode fazer:</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li className="flex items-center gap-2 text-gray-100">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Acessar todas as estratégias de opções
              </li>
              <li className="flex items-center gap-2 text-gray-100">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Configurar automações
              </li>
              <li className="flex items-center gap-2 text-gray-100">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Integrar com exchanges
              </li>
              <li className="flex items-center gap-2 text-gray-100">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Acompanhar resultados em tempo real
              </li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Fechar
          </Button>
          <Button onClick={onContinue} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
            Começar Agora
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
