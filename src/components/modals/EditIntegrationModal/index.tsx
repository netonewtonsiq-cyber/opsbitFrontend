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
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useIntegrationTypesStore, useUserIntegrationsStore } from '@/store';
import { IIntegrationTypes, IntegrationTypesEnum } from '@/types/IntegrationTypes';
import { IUserIntegrations, IUserIntegrationsLNMarkets } from '@/types/UserIntegrations';
import * as React from 'react';
import { toast } from 'sonner';

export interface EditIntegrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userIntegration: IUserIntegrations | null;
}

const LnmarketsForm = React.lazy(() => import('../IntegrationModal/components/lnmarkets'));

export default function EditIntegrationModal({ open, onOpenChange, userIntegration }: EditIntegrationModalProps) {
  const [integrationType, setIntegrationType] = React.useState<IIntegrationTypes | null>(null);
  const [integrationData, setIntegrationData] = React.useState<IUserIntegrationsLNMarkets | object>({});
  const [isFormValid, setIsFormValid] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isEnabled, setIsEnabled] = React.useState(userIntegration?.isEnabled || false);

  const { integrationTypes, get: getIntegrationTypes } = useIntegrationTypesStore();
  const { update } = useUserIntegrationsStore();

  React.useEffect(() => {
    if (open && integrationTypes.length === 0) {
      getIntegrationTypes();
    }
  }, [open, integrationTypes.length, getIntegrationTypes]);

  React.useEffect(() => {
    if (!open) {
      setIntegrationType(null);
      setIntegrationData({});
      setIsSubmitting(false);
      setIsFormValid(false);
      setIsEnabled(false);
      return;
    }
    if (userIntegration) {
      const type = integrationTypes.find((t) => t._id === userIntegration.integrationId) || null;
      setIntegrationType(type);
      setIntegrationData(userIntegration.integrationData || {});
      setIsEnabled(userIntegration.isEnabled || false);
    }
  }, [open, userIntegration, integrationTypes]);

  const handleFormChange = React.useCallback((data: IUserIntegrationsLNMarkets, valid: boolean) => {
    setIntegrationData(data);
    setIsFormValid(valid);
  }, []);

  const handleSave = async () => {
    if (!userIntegration) return;
    if (!isFormValid) return;
    try {
      setIsSubmitting(true);
      const payload: IUserIntegrations = {
        ...userIntegration,
        integrationData: integrationData as IUserIntegrationsLNMarkets,
        isEnabled,
      };
      const ok = await update(payload as IUserIntegrations);
      if (ok) {
        toast.success('Integração atualizada com sucesso.');
        onOpenChange(false);
      }
    } catch (error) {
      console.error(error);
      toast.error('Erro ao atualizar integração.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{integrationType?.name || 'Editar Integração'}</DialogTitle>
          <DialogDescription>
            {integrationType?.description || 'Atualize as credenciais ou o nome desta integração.'}
          </DialogDescription>
        </DialogHeader>

        {/* No wizard step for edit mode; show only the form */}

        <React.Suspense fallback={<div className="text-sm text-muted-foreground">Carregando...</div>}>
          {integrationType?.slug === IntegrationTypesEnum.LNMARKETS ? (
            <LnmarketsForm
              defaultValues={(integrationData as IUserIntegrationsLNMarkets) || {}}
              onSubmit={handleFormChange}
            />
          ) : (
            <div className="text-sm text-muted-foreground">Formulário não disponível para esta integração.</div>
          )}
        </React.Suspense>

        {/* TODO: add switch to enable/disable integration */}

        <div className="flex items-center gap-2">
          <Switch id="airplane-mode" checked={isEnabled} onCheckedChange={(checked) => setIsEnabled(checked)} />
          <Label htmlFor="airplane-mode">Ativar integração</Label>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!isFormValid || isSubmitting} className={cn('min-w-[120px]')}>
            {isSubmitting ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
