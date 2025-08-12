'use client';

import { useEffect, useState } from 'react';

import { BotIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAutomationSettingsStore } from '@/store/automationSettings.store';
import AutomacaoDeEntradaTab from './components/AutomacaoDeEntradaTab';
import GerenciamentoDeLucroTab from './components/GerenciamentoDeLucroTab';
import ProtecaoDeMargemTab from './components/ProtecaoDeMargemTab';
import SeguraTab from './components/SeguraTab';

export default function AutomacoesPage() {
  const [activeTab, setActiveTab] = useState('automacao-de-entrada');
  const { automationSettings, isLoading, get, enableOrDisable } = useAutomationSettingsStore();
  const automationEnabled = Boolean(automationSettings?.isEnabled);

  // Confirm dialog state for automation toggle
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState<boolean>(false);
  const [pendingAutomationEnabledValue, setPendingAutomationEnabledValue] = useState<boolean | null>(null);

  useEffect(() => {
    // Load current automation settings once on mount
    get();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleRequestAutomationToggle(nextValue: boolean) {
    setPendingAutomationEnabledValue(Boolean(nextValue));
    setIsConfirmDialogOpen(true);
  }

  function handleConfirmAutomationToggle() {
    (async () => {
      if (typeof pendingAutomationEnabledValue === 'boolean') {
        const id = automationSettings?._id;
        if (id) {
          await enableOrDisable(id, { isEnabled: pendingAutomationEnabledValue });
        }
      }
      setIsConfirmDialogOpen(false);
      setPendingAutomationEnabledValue(null);
    })();
  }

  function handleCancelAutomationToggle() {
    setIsConfirmDialogOpen(false);
    setPendingAutomationEnabledValue(null);
  }

  // Local page state only controls the master automation switch

  return (
    <div className="flex flex-col gap-4 p-6">
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">
            <div className="flex items-center gap-2">
              <BotIcon className="w-4 h-4" />
              Automação
            </div>
            <div className="text-sm text-muted-foreground">
              Ligue ou desligue para executar ou pausar todas as automações.
            </div>
          </CardTitle>
          <CardAction>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Desligado</span>
                <Switch
                  checked={automationEnabled}
                  onCheckedChange={(v: boolean) => handleRequestAutomationToggle(Boolean(v))}
                  disabled={isLoading || !automationSettings?._id}
                  aria-label="Ligar/Desligar automação"
                />
                <span>Ligado</span>
              </div>
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          {automationEnabled ? (
            <div className="rounded-md border px-3 py-2 text-sm text-white bg-white/30" aria-live="polite">
              Operações e trades ativos. As automações continuarão funcionando até que você desative a automação.
            </div>
          ) : (
            <div className="rounded-md border px-3 py-2 text-sm text-white bg-red-500" aria-live="polite">
              Automação desativada: todas as automações serão desativadas e nenhuma operação (trade) será executada.
            </div>
          )}
        </CardContent>
      </Card>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex justify-center">
          <TabsList className="bg-card border text-muted-foreground w-full lg:w-full justify-evenly overflow-x-auto">
            <TabsTrigger value="automacao-de-entrada">Automação de Entrada</TabsTrigger>
            <TabsTrigger value="seguro">Seguro</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="automacao-de-entrada" className="mt-6 space-y-6">
          <AutomacaoDeEntradaTab />
          <GerenciamentoDeLucroTab />
          <ProtecaoDeMargemTab />
        </TabsContent>
        <TabsContent value="seguro" className="mt-6">
          <SeguraTab />
        </TabsContent>
      </Tabs>
      {/* Confirm dialog for automation toggle */}
      <Dialog
        open={isConfirmDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            handleCancelAutomationToggle();
          } else {
            setIsConfirmDialogOpen(true);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pendingAutomationEnabledValue ? 'Ligar automação' : 'Desligar automação'}</DialogTitle>
            <DialogDescription>
              {pendingAutomationEnabledValue
                ? 'Tem certeza que deseja ligar a automação? As operações e trades serão retomados.'
                : 'Tem certeza que deseja desligar a automação? Todas as automações serão pausadas e nenhuma operação será executada.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelAutomationToggle}>
              Cancelar
            </Button>
            <Button onClick={handleConfirmAutomationToggle}>Confirmar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
