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

interface InsuranceConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  insurance: IInsurance;
  protectedUsd: number;
}

export default function InsuranceConfirmDialog({
  open,
  onOpenChange,
  insurance,
  protectedUsd,
}: InsuranceConfirmDialogProps) {
  const { buy } = useUserInsurancesStore();
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);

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

  const askPriceRaw = insurance?.data?.ask_price ?? null;
  const askPriceTotal = askPriceRaw !== null ? askPriceRaw * 120000 : null;
  const expiryCode = insurance?.data?.instrument_name?.split('-')[1];
  const expiryDate = parseDeribitExpiry(expiryCode);
  const remainingDays = getRemainingDaysUntil(expiryDate);
  const pricePerDay = askPriceTotal !== null && remainingDays !== null ? askPriceTotal / remainingDays : null;
  const targetStr = insurance?.data?.instrument_name?.split('-')[2];
  const targetUsd = targetStr !== undefined ? Number(targetStr) : NaN;

  const handleConfirm = async () => {
    if (!insurance) return;
    try {
      setIsSubmitting(true);
      const success = await buy(insurance);
      if (success) {
        onOpenChange(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // valor protegido = percentual * (balance / 100_000_000) * settlementPriceUsd

  // (percentual * (strike - settlementPriceUsd)) / settlementPriceUsd)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmar compra do seguro</DialogTitle>
          <DialogDescription>Revise os detalhes antes de confirmar.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Índice</span>
            <span className="font-medium">{insurance?.data?.underlying_index || '-'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Strike</span>
            <span className="font-medium">{expiryCode || '-'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Target</span>
            <span className="font-medium">{Number.isNaN(targetUsd) ? '-' : `${formatNumber(targetUsd)} USD`}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Preço por dia</span>
            <span className="font-medium">{pricePerDay === null ? '-' : `${formatNumber(pricePerDay)} USD / dia`}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Preço total</span>
            <span className="font-medium">{askPriceTotal === null ? '-' : `${formatNumber(askPriceTotal)} USD`}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Valor protegido (USD)</span>
            <span className="font-medium">{formatNumber(protectedUsd)}</span>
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
  );
}
