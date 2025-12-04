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
import { useUserInsurancesStore } from '@/store/userInsurances.store';
import { IInsurance } from '@/types/Insurances';
import { Check } from 'lucide-react';
import { ModeEnum } from '../ConfigurationsForm';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import { useBitcoinStore } from '@/store';

interface InsuranceConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  insurance: IInsurance & { additionalData?: Record<string, unknown> };
  protectedUsd: number;
  protectionPercent: number;
  settlementPriceUsd: number;
  userIntegrationId?: string;
  balance?: number;
  mode: ModeEnum;
}

export default function InsuranceConfirmDialog({
  open,
  onOpenChange,
  insurance,
  protectionPercent,
  settlementPriceUsd,
  userIntegrationId,
  balance,
  mode
}: InsuranceConfirmDialogProps) {
  const { buy } = useUserInsurancesStore();
  const { bitcoin } = useBitcoinStore();
  
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [isSuccessOpen, setIsSuccessOpen] = React.useState<boolean>(false);

  function formatNumber(value?: number | null) {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
  }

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

  const askPriceRaw = insurance?.parsed?.ask_price ?? null;
  const askPriceTotal = askPriceRaw !== null ? askPriceRaw * 120000 : null;
  const expiryCode = insurance?.parsed?.instrument_name?.split('-')[1];
  const expiryDate = parseDeribitExpiry(expiryCode);
  const remainingDays = getRemainingDaysUntil(expiryDate);
  const pricePerDay = askPriceTotal !== null && remainingDays !== null ? askPriceTotal / remainingDays : null;
  const targetStr = insurance?.parsed?.instrument_name?.split('-')[2];
  const targetUsd = targetStr !== undefined ? Number(targetStr) : NaN;

  const ceilNumber = insurance.source === UserIntegrationTypeEnum.deribit
    ? 10
    : 100;

  let contracts =
    protectionPercent && balance && settlementPriceUsd
      ? Math.ceil(
          (((protectionPercent / 100) * (balance / 100_000_000) * settlementPriceUsd) /
            (targetUsd - settlementPriceUsd)) *
            ceilNumber,
        ) / ceilNumber
      : 0;

  if (mode === ModeEnum.USD_M_ORDENS) {
    contracts =
    protectionPercent && balance && settlementPriceUsd
      ? Math.ceil(
          ((protectionPercent / 100) * (balance) / (targetUsd - settlementPriceUsd)) * ceilNumber,
        ) / ceilNumber
      : 0;
  }

  function getAdditionalNumber(data: unknown, key: 'pricePerDay' | 'ask_price'): number | null {
    if (!data || typeof data !== 'object') return null;
    const value = (data as Record<string, unknown>)[key];
    return typeof value === 'number' ? value : null;
  }

  const btcPriceMultiplier = insurance.source === UserIntegrationTypeEnum.deribit
      ? (bitcoin?.btcUsd || 0)
      : 1;

  const pricePerDayAdditional = getAdditionalNumber(insurance?.additionalData, 'pricePerDay');
  // const askPriceAdditional = getAdditionalNumber(insurance?.additionalData, 'ask_price');
  const pricePerDayDisplay = pricePerDayAdditional ?? pricePerDay;
  const askPriceTotalDisplay = askPriceRaw ? askPriceRaw * btcPriceMultiplier : null;

  const handleConfirm = async () => {
    if (!insurance) return;
    try {
      setIsSubmitting(true);
      const success = await buy({
        selectedInsuranceId: insurance._id,
        contractsToBuy: insurance.additionalData?.contractsToBuy as number | undefined,
        protectionPercent,
        userIntegrationId,
        analysisInfos: {
          totalGuarantees: balance || 0,
          settlementPriceUsd,
          mode
        }
      });
      if (success) {
        onOpenChange(false);
        setIsSuccessOpen(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar compra do seguro</DialogTitle>
            <DialogDescription>Revise os detalhes antes de confirmar.</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Índice</span>
              <span className="font-medium">{insurance?.parsed?.underlying || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Vencimento</span>
              <span className="font-medium">{expiryCode || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Strike</span>
              <span className="font-medium">{Number.isNaN(targetUsd) ? '-' : `${formatNumber(targetUsd)} USD`}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Preço por dia</span>
              <span className="font-medium">
                {pricePerDayDisplay === null ? '-' : `${formatNumber(pricePerDayDisplay)} USD / dia`}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Preço total do seguro</span>
              <span className="font-medium">
                {askPriceTotalDisplay === null ? '-' : `${formatNumber(askPriceTotalDisplay * contracts)} USD`}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Valor protegido (USD)</span>
              <span className="font-medium">
                {/* {formatNumber((targetUsd * settlementPriceUsd) / settlementPriceUsd)} USD */}
                {formatNumber(balance)} USD
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button onClick={handleConfirm} disabled={isSubmitting}>
              {isSubmitting ? 'Confirmando...' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isSuccessOpen} onOpenChange={setIsSuccessOpen}>
        <DialogContent>
          <DialogHeader className="flex items-center justify-center">
            <Check className="w-20 h-20 mr-2 text-primary" />
            <DialogTitle>Compra concluída</DialogTitle>
            <DialogDescription>Seu seguro foi adquirido com sucesso.</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Instrumento</span>
              <span className="font-medium">{insurance?.parsed?.instrument_name || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Preço do seguro</span>
              <span className="font-medium">
                {askPriceTotalDisplay === null ? '-' : `${formatNumber(askPriceTotalDisplay * contracts)} USD`}
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setIsSuccessOpen(false)}>Ok</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
