'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useIntegrationTypesStore, useUserIntegrationsStore } from '@/store';
import { IIntegrationTypes, IntegrationTypesEnum } from '@/types/IntegrationTypes';
import { IUserIntegrationsBybit, IUserIntegrationsDeribit, IUserIntegrationsLNMarkets } from '@/types/UserIntegrations';
import { ArrowLeft, CheckCircle2, PlugZap } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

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
}

const LnmarketsForm = React.lazy(() => import('./components/lnmarkets'));
const DeribitForm = React.lazy(() => import('./components/deribit'));
const BybitForm = React.lazy(() => import('./components/bybit'));

// Future mapping: integration type -> form component

export default function IntegrationModal({ open, onOpenChange }: IntegrationModalProps) {
  const [step, setStep] = React.useState<1 | 2>(1);
  const [selectedIntegrationType, setSelectedIntegrationType] = React.useState<IIntegrationTypes | null>(null);
  const [integrationData, setIntegrationData] = React.useState<
    IUserIntegrationsLNMarkets | IUserIntegrationsDeribit | IUserIntegrationsBybit | object
  >({});
  const [isFormValid, setIsFormValid] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { integrationTypes } = useIntegrationTypesStore();
  const { create } = useUserIntegrationsStore();

  React.useEffect(() => {
    if (!open) {
      setStep(1);
      setSelectedIntegrationType(null);
      setIntegrationData({});
      setIsSubmitting(false);
    }
  }, [open]);

  const handleFormChange = React.useCallback(
    (data: IUserIntegrationsLNMarkets | IUserIntegrationsDeribit | IUserIntegrationsBybit, valid: boolean) => {
      setIntegrationData(data);
      setIsFormValid(valid);
    },
    [],
  );

  const canContinue = React.useMemo(() => {
    if (step === 1) return Boolean(selectedIntegrationType);
    if (step === 2) {
      if (!selectedIntegrationType) return false;
      return isFormValid && Object.keys(integrationData).length > 0;
    }
    return false;
  }, [step, selectedIntegrationType, integrationData, isFormValid]);

  const handleContinue = async () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (!selectedIntegrationType) return;
    handleSubmit({
      integrationData: integrationData as
        | IUserIntegrationsLNMarkets
        | IUserIntegrationsDeribit
        | IUserIntegrationsBybit,
    });
  };

  const handleSubmit = async ({
    integrationData,
  }: {
    integrationData: IUserIntegrationsLNMarkets | IUserIntegrationsDeribit | IUserIntegrationsBybit;
  }) => {
    if (!selectedIntegrationType) return toast.error('Selecione um tipo de integração.');

    if (!integrationData) return toast.error('Informe os dados da integração.');

    try {
      setIsSubmitting(true);
      const response = await create({
        integrationId: selectedIntegrationType?._id as string,
        integrationData,
      });
      if (response) {
        onOpenChange(false);
        toast.success('Integração criada com sucesso.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Erro ao criar integração.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{step === 1 ? 'Nova Integração' : selectedIntegrationType?.name}</DialogTitle>
          <DialogDescription>
            {step === 1
              ? 'Selecione o tipo de integração que deseja conectar.'
              : selectedIntegrationType?.description ?? 'Informe a chave da API para conectar.'}
          </DialogDescription>
        </DialogHeader>

        {/* Wizard steps with inline back button and labels */}
        <div className="flex items-center gap-2 mb-2">
          {step === 2 ? (
            <Button variant="ghost" size="sm" onClick={() => setStep(1)} aria-label="Voltar" className="-ml-1">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          ) : (
            <div className="w-7" />
          )}
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className={cn('text-muted-foreground', step >= 1 && 'text-foreground font-medium')}>
                Selecionar integração
              </span>
              <span className={cn('text-muted-foreground', step >= 2 && 'text-foreground font-medium')}>Conectar</span>
            </div>
            <div className="flex items-center gap-2">
              <div className={cn('h-2 flex-1 rounded-full bg-muted', step >= 1 && 'bg-primary/20')}>
                <div
                  className={cn('h-2 rounded-full bg-transparent', step >= 1 && 'bg-primary')}
                  style={{ width: '100%' }}
                />
              </div>
              <div className={cn('h-2 flex-1 rounded-full bg-muted', step >= 2 && 'bg-primary/20')}>
                <div
                  className={cn('h-2 rounded-full', step >= 2 ? 'bg-primary' : 'bg-transparent')}
                  style={{ width: step >= 2 ? '100%' : 0 }}
                />
              </div>
            </div>
          </div>
        </div>

        {step === 1 && (
          <div className="grid gap-4">
            <Label className="mb-1 block">Tipo de integração</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {integrationTypes.map((integrationType) => {
                const isActive = selectedIntegrationType?._id === integrationType._id;
                return (
                  <Button
                    key={integrationType._id}
                    type="button"
                    variant={isActive ? 'default' : 'outline'}
                    className={cn(
                      'w-full justify-start h-auto py-3 px-3 rounded-[0.5rem]',
                      isActive && 'bg-primary/80 hover:bg-primary/90 text-primary-foreground',
                    )}
                    onClick={() => setSelectedIntegrationType(integrationType)}
                    aria-pressed={isActive}
                  >
                    <div className="flex items-start gap-3 w-full">
                      <div className={cn('rounded-md p-2 shrink-0', isActive ? 'bg-white/20' : 'bg-muted/50')}>
                        <PlugZap className={cn('w-4 h-4', isActive ? 'text-primary-foreground' : 'text-primary')} />
                      </div>
                      <div className="flex-1 min-w-0 text-left flex flex-col gap-1 justify-between w-full">
                        <div
                          className={`font-medium leading-tight break-words ${
                            isActive ? 'text-primary-foreground' : 'text-primary'
                          }`}
                        >
                          {integrationType.name}
                        </div>
                        <div
                          className={`text-xs text-muted-foreground break-words whitespace-pre-wrap ${
                            isActive ? 'text-primary-foreground' : 'text-white'
                          }`}
                        >
                          {integrationType.description}
                        </div>
                      </div>
                      {isActive && <CheckCircle2 className="w-4 h-4 shrink-0 mt-1" />}
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && selectedIntegrationType && (
          <React.Suspense fallback={<div className="text-sm text-muted-foreground">Carregando...</div>}>
            {selectedIntegrationType.slug === IntegrationTypesEnum.LNMARKETS && (
              <LnmarketsForm
                defaultValues={(integrationData as IUserIntegrationsLNMarkets) || {}}
                onSubmit={(data, valid) => handleFormChange(data, valid)}
              />
            )}
            {selectedIntegrationType.slug === IntegrationTypesEnum.DERIBIT && (
              <DeribitForm
                defaultValues={(integrationData as IUserIntegrationsDeribit) || {}}
                onSubmit={(data, valid) => handleFormChange(data, valid)}
              />
            )}
            {selectedIntegrationType.slug === IntegrationTypesEnum.BYBIT && (
              <BybitForm
                defaultValues={(integrationData as IUserIntegrationsBybit) || {}}
                onSubmit={(data, valid) => handleFormChange(data, valid)}
              />
            )}
            {![IntegrationTypesEnum.LNMARKETS, IntegrationTypesEnum.DERIBIT, IntegrationTypesEnum.BYBIT].includes(
              selectedIntegrationType.slug || '',
            ) && <div className="text-sm text-muted-foreground">Formulário não disponível para esta integração.</div>}
          </React.Suspense>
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
