'use client';

import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FormatBTCToUsdCurrencyString } from '@/lib/formatters/currency';
import { IRollingEstimate, useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

interface IProps {
    btcPriceMultiplier: number;
    toggle: (isOpen: boolean) => void;
    isOpen: boolean;
    strategyId: string;
    rollingEstimate: IRollingEstimate | null;
    source?: UserIntegrationTypeEnum;
    onSuccess: () => void;
}

export default function RollingDialog({ btcPriceMultiplier, isOpen, toggle, strategyId, rollingEstimate, source, onSuccess }: IProps) {
    const { roll, isLoading } = useUserOptionStrategiesStore();

    const handleRollConfirm = async () => {
        const success = await roll(strategyId);

        if (success) {
            onSuccess();
            toggle(false);
        }
    };

    return (
      <Dialog open={isOpen} onOpenChange={() => toggle(true)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <DialogTitle>Confirmar Rolling da Estratégia</DialogTitle>
                <DialogDescription className="mt-1">Tem certeza que deseja rolar esta estratégia?</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="py-4">
            <div className="p-4 bg-amber-950/20 rounded-lg border border-amber-800">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-amber-900 dark:text-amber-100 mb-1">Aviso Importante</p>
                  <p className="text-amber-800 dark:text-amber-200">
                    Esta ação irá fechar as posições atuais e abrir novas posições com vencimento posterior. Esta
                    operação não pode ser desfeita.
                  </p>
                </div>
              </div>
            </div>

            {/* Show rolling estimate summary if available */}
            {rollingEstimate && (
              <div className="mt-4 p-4 bg-blue-950/20 rounded-lg border border-blue-800">
                <h4 className="text-sm font-medium mb-3 text-blue-900 dark:text-blue-100">Resumo da Estimativa</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Lucro de Mercado:</span>
                    <span
                      className={`font-medium ${
                        rollingEstimate.estimates.legsProfit >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.legsProfit, btcPriceMultiplier)}
                    </span>
                  </div>
                  {(source === UserIntegrationTypeEnum.deribit || source === UserIntegrationTypeEnum.deribitTestnet) && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Lucro Combo:</span>
                      <span
                        className={`font-medium ${
                          rollingEstimate.estimates.comboProfit >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {FormatBTCToUsdCurrencyString(rollingEstimate.estimates.comboProfit, btcPriceMultiplier)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => toggle(false)} disabled={isLoading}>
              Cancelar
            </Button>
            <Button
              onClick={handleRollConfirm}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isLoading ? (
                <>
                  <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Confirmar Rolling
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
}
