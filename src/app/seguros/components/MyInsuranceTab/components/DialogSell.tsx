'use client';

import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserInsurancesStore } from '@/store/userInsurances.store';
import { IUserInsurances } from '@/types/UserInsurances';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import { formatNumber } from '@/utils/formatNumber';
import { formatDate } from '@/utils/formatDate';

interface ICustomUserInsurances extends IUserInsurances {
  currentInsuranceData?: Record<string, unknown>;
}

interface IProps {
    toggle: (value: boolean) => void;
    selectedInsuranceId: string | null;
    handleSelectInsuranceId: (id: string | null) => void;  
    isSubmitting: boolean;
    setIsSubmitting: (value: boolean) => void;
}

export default function DialogSell({ toggle, selectedInsuranceId, handleSelectInsuranceId, isSubmitting, setIsSubmitting }: IProps) {
  const { userInsurances, sell } = useUserInsurancesStore();
  const { bitcoin } = useBitcoinStore();

  const selectedInsurance: ICustomUserInsurances | null = React.useMemo(() => {
    return userInsurances.find((x) => x._id === selectedInsuranceId) || null;
  }, [selectedInsuranceId, userInsurances]);

  function parseDeribitExpiry(code?: string): Date | null {
    if (!code) return null;
    const match = code.match(/^(\d{2})([A-Z]{3})(\d{2})$/i);
    if (!match) return null;
    const [, ddStr, mmmStr, yyStr] = match;
    const day = Number(ddStr);
    const months = {
      JAN: 0,
      FEB: 1,
      MAR: 2,
      APR: 3,
      MAY: 4,
      JUN: 5,
      JUL: 6,
      AUG: 7,
      SEP: 8,
      OCT: 9,
      NOV: 10,
      DEC: 11,
    } as const;
    const month = (months as Record<string, number>)[mmmStr.toUpperCase()];
    if (month === undefined) return null;
    const year = 2000 + Number(yyStr);
    const date = new Date(Date.UTC(year, month, day));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function getRemainingDaysUntil(date?: Date | null): number | null {
    if (!date) return null;
    const now = new Date();
    const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const end = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    const msPerDay = 24 * 60 * 60 * 1000;
    const diff = Math.ceil((end - start) / msPerDay);
    return diff <= 0 ? 1 : diff;
  }

  return (
    <Dialog open={!!selectedInsurance} onOpenChange={(o) => !isSubmitting && handleSelectInsuranceId(o ? selectedInsuranceId : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar venda do seguro</DialogTitle>
            <DialogDescription>Essa ação irá vender seu seguro pelo preço de mercado atual.</DialogDescription>
          </DialogHeader>

          {(() => {
            const data = (selectedInsurance?.insuranceData || {}) as {
              instrument_name?: string;
              underlying_index?: string;
              volume?: number;

              symbol?: string;
              indexPrice?: string;
            };

            const source = selectedInsurance?.source === UserIntegrationTypeEnum.deribit
                ? UserIntegrationTypeEnum.deribit
                : UserIntegrationTypeEnum.bybit;
              
            const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
              ? (bitcoin?.btcUsd ?? 0)
              : 1;

            const instrument = source === UserIntegrationTypeEnum.deribit
              ? data?.instrument_name
              : data?.symbol;

            const parts = instrument?.split('-') || [];
            const expiryCode = parts[1];
            const expiryDate = parseDeribitExpiry(expiryCode);
            const remainingDays = getRemainingDaysUntil(expiryDate);
            const targetStr = parts[2];
            const targetUsd = targetStr !== undefined ? Number(targetStr) : NaN;
            const buyPriceUsd =
              selectedInsurance?.buyPrice != null
                ? selectedInsurance.buyPrice * btcPriceMultiplier * 0.9
                : null;
            const pricePerDay =
              buyPriceUsd != null && remainingDays != null ? (buyPriceUsd / remainingDays) * 0.9 : null;
            // const perContractPriceUsd = (buyPriceUsd != null && contracts) ? buyPriceUsd / contracts : null;

            const insurancePrice = selectedInsurance?.contractsBought
              ? (selectedInsurance.currentInsuranceData as unknown as Record<string, number>).bid_price * btcPriceMultiplier * selectedInsurance.contractsBought
              : null;
              

            return (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Strike ($)</span>
                  <span className="font-medium">
                    {Number.isNaN(targetUsd) ? '-' : `${formatNumber(targetUsd)} USD`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Preço por dia ($)</span>
                  <span className="font-medium">
                    {pricePerDay === null ? '-' : `${formatNumber(pricePerDay)} USD / dia`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-400">Preço do seguro ($)</span>
                  <span className="font-medium text-blue-600">
                    {insurancePrice ? `${formatNumber(insurancePrice)} USD` : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Preço do contrato ($)</span>
                  <span className="font-medium">
                    {selectedInsurance === null ? '-' : `${formatNumber((selectedInsurance.buyPricePerContact ?? 0) * btcPriceMultiplier)} USD`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Data da compra</span>
                  <span className="font-medium">{formatDate(selectedInsurance?.buyDate)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Fonte</span>
                  <span className="font-medium">{selectedInsurance?.source || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium">{selectedInsurance?.status || '-'}</span>
                </div>
                {instrument ? (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Instrumento</span>
                    <span className="font-medium">{instrument}</span>
                  </div>
                ) : null}
              </div>
            );
          })()}

          <DialogFooter>
            <Button variant="secondary" onClick={() => handleSelectInsuranceId(null)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button
              onClick={async () => {
                if (!selectedInsuranceId) return;
                try {
                  setIsSubmitting(true);
                  const ok = await sell({ _id: selectedInsuranceId });
                  if (ok) {
                    handleSelectInsuranceId(null);
                    toggle(true);
                  }
                } finally {
                  setIsSubmitting(false);
                }
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Confirmando...' : 'Confirmar venda'}
            </Button>
          </DialogFooter>
        </DialogContent>
    </Dialog>
  );
}
