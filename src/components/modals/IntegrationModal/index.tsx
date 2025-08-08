'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ArrowLeft, CheckCircle2, PlugZap } from 'lucide-react';
import * as React from 'react';

export interface IntegrationOption {
  id: string;
  name: string;
  provider: string;
  description?: string;
  requiresApiKey?: boolean;
  scopes?: string[];
}

export interface IntegrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: IntegrationOption[];
  onSubmit: (payload: { optionId: string; apiKey?: string }) => Promise<void> | void;
}

export default function IntegrationModal({ open, onOpenChange, options, onSubmit }: IntegrationModalProps) {
  const [step, setStep] = React.useState<1 | 2>(1);
  const [selected, setSelected] = React.useState<string>('');
  const [apiKey, setApiKey] = React.useState<string>('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const selectedOption = React.useMemo(() => options.find((o) => o.id === selected), [options, selected]);

  React.useEffect(() => {
    if (!open) {
      setStep(1);
      setSelected('');
      setApiKey('');
      setIsSubmitting(false);
    }
  }, [open]);

  const canContinue = React.useMemo(() => {
    if (step === 1) return Boolean(selected);
    if (step === 2) {
      if (!selectedOption) return false;
      if (selectedOption.requiresApiKey === false) return true;
      return apiKey.trim().length > 0;
    }
    return false;
  }, [step, selected, selectedOption, apiKey]);

  const handleContinue = async () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (!selectedOption) return;
    try {
      setIsSubmitting(true);
      await onSubmit({ optionId: selectedOption.id, apiKey: apiKey.trim() || undefined });
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{step === 1 ? 'Nova Integração' : selectedOption?.name}</DialogTitle>
          <DialogDescription>
            {step === 1
              ? 'Selecione o tipo de integração que deseja conectar.'
              : selectedOption?.description ?? 'Informe a chave da API para conectar.'}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="grid gap-4">
            <Label className="mb-1 block">Tipo de integração</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {options.map((opt) => {
                const isActive = selected === opt.id;
                return (
                  <Button
                    key={opt.id}
                    type="button"
                    variant={isActive ? 'default' : 'outline'}
                    className={cn(
                      'justify-start h-auto py-3 px-3 rounded-[0.5rem]',
                      isActive && 'bg-primary hover:bg-primary/90 text-primary-foreground',
                    )}
                    onClick={() => setSelected(opt.id)}
                    aria-pressed={isActive}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className={cn('rounded-md p-2', isActive ? 'bg-white/20' : 'bg-muted/50')}>
                        <PlugZap className={cn('w-4 h-4', isActive ? 'text-primary-foreground' : 'text-primary')} />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="font-medium leading-tight">{opt.name}</div>
                        <div className="text-xs text-muted-foreground">{opt.provider}</div>
                        {opt.scopes && opt.scopes.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {opt.scopes.map((s) => (
                              <Badge key={s} variant="secondary" className="bg-muted text-foreground/90">
                                {s}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      {isActive && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="-ml-1">
                <ArrowLeft className="w-4 h-4 mr-1" /> Voltar
              </Button>
              <div className="ml-auto flex items-center gap-1 text-emerald-500 text-sm">
                <CheckCircle2 className="w-4 h-4" /> Passo 2 de 2
              </div>
            </div>

            {selectedOption?.requiresApiKey !== false && (
              <div>
                <Label htmlFor="apiKey" className="mb-1 block">
                  API Key
                </Label>
                <Input
                  id="apiKey"
                  placeholder="cole sua chave da API aqui"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Sua chave é armazenada com segurança e usada apenas para autenticação com o provedor.
                </p>
              </div>
            )}

            {selectedOption?.scopes && selectedOption.scopes.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedOption.scopes.map((s) => (
                  <Badge key={s} variant="secondary" className="bg-muted text-foreground/90">
                    {s}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button onClick={handleContinue} disabled={!canContinue || isSubmitting} className={cn('min-w-[120px]')}>
            {step === 1 ? 'Continuar' : isSubmitting ? 'Conectando...' : 'Conectar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
