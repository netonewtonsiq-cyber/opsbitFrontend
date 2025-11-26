'use client';

import { Trash2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { FormatBTCToUsdCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';
import { useUserStore } from '@/store';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

export default function UnmountStrategy({ strategy }: { strategy: IUserOptionStrategies }) {
  const params = useParams();
  const router = useRouter();
  const strategyId = params.id as string;
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { user } = useUserStore();
  const { unmount, remove, isLoading: isUpdating } = useUserOptionStrategiesStore();
  const { bitcoin } = useBitcoinStore();

  const handleUnmountClick = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmUnmount = async () => {
    setShowConfirmDialog(false);
    const success = await unmount(strategyId);
    if (success) {
      // Redirect to strategies list after successful unmount
      router.push('/estrategias');
    }
  };

  const handleCancelUnmount = () => {
    setShowConfirmDialog(false);
  };

  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    setShowDeleteDialog(false);
    const success = await remove(strategyId);
    if (success) {
      toast.success('Estratégia excluída com sucesso');
      router.push('/estrategias');
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
  };

  if (user?._id !== "68bf7ecfb5af2eae18ebed68") {
    return null;
  }

  const source = strategy.balance?.[0]?.instrument_name?.endsWith('USDT')
    ? UserIntegrationTypeEnum.bybit
    : UserIntegrationTypeEnum.deribit;

  const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
   ? bitcoin?.btcUsd
   : 1;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="w-5 h-5" />
            {strategy.status !== 'INACTIVE' ? 'Desmontar Estratégia' : 'Excluir Estratégia'}
          </CardTitle>
          <CardDescription>
            Esta ação irá remover completamente a estratégia do sistema. Esta ação não pode ser desfeita.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4 justify-between">
              {strategy.status !== 'INACTIVE' && (
                <div className="text-sm bg-muted px-4 py-1 rounded-md border border-muted-foreground/10">
                  <p className="text-muted-foreground">Custo de desmontagem:</p>
                  {strategy?.optionStrategyData?.selectedPair?.longOption?.parsed?.bid_price &&
                  strategy?.optionStrategyData?.selectedPair?.shortOption?.parsed?.ask_price &&
                  strategy?.optionStrategyData?.contractQuantity ? (
                    (() => {
                      const cost =
                        (strategy?.optionStrategyData?.selectedPair?.longOption?.parsed?.bid_price ??
                          0 - (strategy?.optionStrategyData?.selectedPair?.shortOption?.parsed?.ask_price ?? 0)) *
                        (strategy?.optionStrategyData?.contractQuantity ?? 0);
                      const isPositive = cost >= 0;
                      return (
                        <div className="space-y-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <p
                                  className={`font-medium text-center ${
                                    isPositive ? 'text-green-600' : 'text-red-600'
                                  }`}
                                >
                                  {FormatBTCToUsdCurrencyString(cost, btcPriceMultiplier)}
                                </p>
                              </TooltipTrigger>
                              <TooltipContent>
                                {isPositive ? 'Você receberá este valor' : 'Você pagará este valor'}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      );
                    })()
                  ) : (
                    <p className="font-medium text-muted-foreground">—</p>
                  )}
                </div>
              )}

              <div className="flex flex-row justify-end gap-3">
                <Button
                  onClick={handleDeleteClick}
                  disabled={isUpdating}
                  variant="outline"
                  size="lg"
                  className="flex items-center gap-2 hover:text-red-500 border-none bg-transparent"
                >
                  <Trash2 size={16} />
                  {isUpdating ? 'Excluindo...' : 'Excluir Estratégia'}
                </Button>
                {strategy.status !== 'INACTIVE' && (
                  <Button
                    onClick={handleUnmountClick}
                    disabled={isUpdating}
                    variant="destructive"
                    size="lg"
                    className="flex items-center gap-2"
                  >
                    <Trash2 size={16} />
                    {isUpdating ? 'Desmontando...' : 'Desmontar Estratégia'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDeleteModal
        show={showConfirmDialog}
        onClose={handleCancelUnmount}
        onConfirm={handleConfirmUnmount}
        title="Desmontar Estratégia"
        buttonTitle="Desmontar Estratégia"
        description={
          <div className="space-y-3">
            <p className="text-sm text-white">
              Tem certeza que deseja desmontar esta estratégia? Esta ação não pode ser desfeita.
            </p>
            <div className="text-sm text-white space-y-2">
              <p className="font-medium">Esta ação irá:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Fechar todas as posições ativas</li>
                <li>Remover a estratégia permanentemente</li>
                <li>Esta ação não pode ser desfeita</li>
              </ul>
            </div>
          </div>
        }
      />

      <ConfirmDeleteModal
        show={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Excluir Estratégia"
        buttonTitle="Excluir Estratégia"
        description={
          <div className="space-y-3">
            <p className="text-sm text-white">
              Tem certeza que deseja excluir esta estratégia? Esta ação não pode ser desfeita.
            </p>
            <div className="text-sm text-white space-y-2">
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li className="text-red-500 font-bold">As posições ativas NÃO serão fechadas</li>
                <li>Excluir a estratégia permanentemente</li>
                <li>Remover todos os dados associados</li>
                <li>Esta ação não pode ser desfeita</li>
              </ul>
            </div>
          </div>
        }
      />
    </>
  );
}
