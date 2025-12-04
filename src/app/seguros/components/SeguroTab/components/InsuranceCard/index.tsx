'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { IInsurance } from '@/types/Insurances';
import { Check, Crown, ShieldCheck } from 'lucide-react';
import { ModeEnum } from '../ConfigurationsForm';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

function formatNumber(value?: number | null) {
  if (value === undefined || value === null) return '-';
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value?: Date | string) {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('pt-BR');
}

function parseDeribitExpiry(code?: string): Date | null {
  if (!code) return null;
  // Expected like "24JAN25"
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
  // Normalize to UTC midnight for day-diff stability
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const end = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = Math.ceil((end - start) / msPerDay);
  return diff <= 0 ? 1 : diff;
}

export default function InsuranceCard({
  insurance,
  setSelectedInsurance,
  selectedInsurance,
  isBestInsurance,
  btcUsd,
  protectionPercent,
  settlementPriceUsd,
  balance,
  mode,
}: {
  insurance: IInsurance;
  setSelectedInsurance: (insurance: IInsurance & { additionalData?: Record<string, unknown> }) => void;
  selectedInsurance: IInsurance | null;
  isBestInsurance?: boolean;
  btcUsd?: number;
  protectionPercent?: number;
  settlementPriceUsd?: number;
  balance?: number;
  mode: ModeEnum;
}) {
  
  const source = insurance?.source === UserIntegrationTypeEnum.deribit
      ? UserIntegrationTypeEnum.deribit
      : UserIntegrationTypeEnum.bybit;
    
  const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
    ? (btcUsd ?? 0)
    : 1;

  const ask_price = insurance.parsed?.ask_price ? insurance.parsed.ask_price * btcPriceMultiplier : null;
  const targetStr = insurance.parsed?.instrument_name?.split('-')[2];
  const targetUsd = targetStr !== undefined ? Number(targetStr) : NaN;
  const expiryCode = insurance.parsed?.instrument_name?.split('-')[1];
  const expiryDate = parseDeribitExpiry(expiryCode);

  const ceilNumber = source === UserIntegrationTypeEnum.deribit ? 10 : 100;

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

  const remainingDays = getRemainingDaysUntil(expiryDate);

  const pricePerDay = ask_price !== null && remainingDays !== null ? (ask_price * contracts) / remainingDays : null;

  return (
    <Card
      key={insurance._id || `${insurance.source}-${insurance.parsed?.instrument_name}`}
      className={`h-full relative ${isBestInsurance ? 'bg-background border-primary/20' : ''}`}
    >
      {isBestInsurance ? (
        <Badge variant="secondary" className="absolute right-3 top-3 bg-primary/30 text-primary">
          <Crown className="w-3 h-3" />
        </Badge>
      ) : null}
      {/* <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs text-muted-foreground">Preço atual</div>
            <div className="font-medium">7 USD / dia</div>
            <div className="text-xs text-muted-foreground">Total: 100 USD</div>
          </div>

          <span className="text-xs text-muted-foreground col-span-2">{insurance.data?.instrument_name || '-'}</span>
        </div>
      </CardHeader> */}
      <CardContent className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-muted-foreground">Strike ($)</div>
          <div className="font-medium">{formatNumber(Number.isNaN(targetUsd) ? undefined : targetUsd)} USD</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Vencimento</div>
          <div className="font-medium">{insurance.parsed?.instrument_name?.split('-')[1] || '-'}</div>
        </div>

        <div>
          <div className="text-xs text-muted-foreground">Preço por dia ($)</div>
          <div className="font-medium">{formatNumber(pricePerDay)} USD / dia</div>
        </div>
        <div>
          <div className="text-xs text-blue-400">Preço do seguro ($)</div>
          <div className="font-medium text-blue-600">{formatNumber(ask_price ? ask_price * contracts : 0)} USD</div>
        </div>

        {/* slider * garantia / (strike - valor de liquidacao) */}
        <div>
          <div className="text-xs text-muted-foreground">Contratos</div>
          <div className="font-medium">{contracts ?? '-'}</div>
        </div>

        <div>
          <div className="text-xs text-muted-foreground">Preço do contrato ($)</div>
          <div className="font-medium">{formatNumber(ask_price)} USD</div>
        </div>
        <div className="col-span-2">
          <div className="text-xs text-muted-foreground">
            Preço atualizado em {formatDate(insurance.updatedAt || insurance.createdAt)}
          </div>
        </div>

        <div className="col-span-2">
          <Button
            variant="outline"
            className={`w-full hover:bg-background hover:border-primary hover:text-primary ${
              selectedInsurance?._id === insurance._id
                ? 'bg-primary text-primary-foreground border-primary hover:bg-primary hover:text-primary-foreground'
                : ''
            }`}
            onClick={() =>
              setSelectedInsurance({
                ...insurance,
                additionalData: {
                  contract_ask_price: ask_price,
                  ask_price: ask_price ?? 0 * contracts,
                  contractsToBuy: contracts,
                  pricePerDay,
                  remainingDays,
                  targetUsd,
                  expiryCode,
                  expiryDate,
                  targetStr,
                },
              })
            }
          >
            {selectedInsurance?._id === insurance._id ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {selectedInsurance?._id === insurance._id ? <span>Selecionado</span> : <span>Selecionar seguro</span>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
