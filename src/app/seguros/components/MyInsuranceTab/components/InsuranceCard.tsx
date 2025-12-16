'use client';

import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { IUserInsurances, UserInsurancesStatusEnum } from '@/types/UserInsurances';
import { Check, DollarSign } from 'lucide-react';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import { formatNumber } from '@/utils/formatNumber';
import { formatDate } from '@/utils/formatDate';

interface ICustomUserInsurances extends IUserInsurances {
  currentInsuranceData?: Record<string, unknown>;
}

interface IProps {
    u: ICustomUserInsurances;
    isSubmitting: boolean;
    handleSellInsurance: (id: string | null) => void;
    selectedInsuranceId: string | null;
}

export default function InsuranceCard({ u, isSubmitting, handleSellInsurance, selectedInsuranceId }: IProps) {
    const { bitcoin } = useBitcoinStore();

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

    function getStatusBadgeClass(status?: string): string {
        switch ((status || '').toUpperCase()) {
        case UserInsurancesStatusEnum.ACTIVE:
            return 'bg-green-100 text-green-700 border-green-200';
        case UserInsurancesStatusEnum.PENDING:
            return 'bg-amber-100 text-amber-700 border-amber-200';
        case UserInsurancesStatusEnum.INACTIVE:
        default:
            return 'bg-muted text-muted-foreground';
        }
    }

    const data = (u.insuranceData || {}) as {
        instrument_name?: string;
        underlying_index?: string;
        volume?: number;

        symbol?: string;
        indexPrice?: string;
    };

    const source = u.source === UserIntegrationTypeEnum.deribit
        ? UserIntegrationTypeEnum.deribit
        : UserIntegrationTypeEnum.bybit;

    const instrument = source === UserIntegrationTypeEnum.deribit
        ? data?.instrument_name
        : data?.symbol;
        
    const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
        ? (bitcoin?.btcUsd ?? 0)
        : 1;

    const parts = instrument?.split('-') || [];
    const expiryCode = parts[1];
    const expiryDate = parseDeribitExpiry(expiryCode);
    const remainingDays = getRemainingDaysUntil(expiryDate);
    const targetStr = parts[2];
    const targetUsd = targetStr !== undefined ? Number(targetStr) : NaN;
    const buyPriceUsd = u.buyPrice != null ? u.buyPrice * btcPriceMultiplier : null;
    const pricePerDay = buyPriceUsd != null && remainingDays != null ? buyPriceUsd / remainingDays : null;
    const sellPriceUsd = u.sellPrice != null ? u.sellPrice * btcPriceMultiplier : null;
    const isActive = true; //|| (u.status === UserInsurancesStatusEnum.ACTIVE && !u.sellDate);

    const insurancePrice = u.contractsBought
        ? (u.currentInsuranceData as unknown as Record<string, number>).bid_price * btcPriceMultiplier * u.contractsBought
        : null;

    const currentValue = u.contractsBought
        ? (u.currentInsuranceData as unknown as Record<string, number>).bid_price * u.contractsBought
        : null;

    return (
        <Card key={u._id} className="h-full relative">
        {u.status ? (
            <Badge className={`absolute right-3 top-3 ${getStatusBadgeClass(u.status)}`}>{u.status}</Badge>
        ) : null}
        <CardContent className="p-4 pb-0 grid grid-cols-2 gap-3">
            <div>
            <div className="text-xs text-muted-foreground">Strike ($)</div>
            <div className="font-medium">
                {Number.isNaN(targetUsd) ? '-' : `${formatNumber(targetUsd)} USD`}
            </div>
            </div>
            <div className="flex items-start justify-between">
            <div>
                <div className="text-xs text-muted-foreground">Vencimento</div>
                <div className="font-medium">{expiryCode || '-'}</div>
            </div>
            </div>

            <div>
            <div className="text-xs text-muted-foreground">Preço por dia ($)</div>
            <div className="font-medium">
                {pricePerDay == null ? '-' : `${formatNumber(pricePerDay)} USD / dia`}
            </div>
            </div>
            <div>
            <div className="text-xs text-blue-400">Preço do seguro ($)</div>
            <div className="font-medium text-blue-600">
                {/* {formatNumber(Number(u.buyPrice ?? 0) * Number(bitcoin?.btcUsd ?? 0))} USD */}
                {insurancePrice ? `${formatNumber(insurancePrice)} USD` : '-'}
            </div>
            </div>

            <div>
            <div className="text-xs text-muted-foreground">Contratos</div>
            <div className="font-medium">{formatNumber(u?.contractsBought)}</div>
            </div>
            <div>
            <div className="text-xs text-muted-foreground">Preço do contrato ($)</div>
            <div className="font-medium">
                {`${formatNumber((u.buyPricePerContact ?? 0) * btcPriceMultiplier)} USD`}
            </div>
            </div>

            <div>
            <div className="text-xs text-muted-foreground">Índice</div>
            <div className="font-medium">
                {source === UserIntegrationTypeEnum.deribit
                ? (data?.underlying_index || '-')
                : (data?.indexPrice ? parseFloat(data.indexPrice).toFixed(2) : '-')
                }</div>
            </div>
            <div>
            <div className="text-xs text-muted-foreground">Fonte</div>
            <div className="font-medium">{u.source || '-'}</div>
            </div>

            {source === UserIntegrationTypeEnum.deribit && (
            <div>
                <div className="text-xs text-muted-foreground">Valor pago</div>
                <div className="font-medium">
                {u.buyPrice === null ? '-' : `${u.buyPrice?.toFixed(4)} BTC`}
                </div>
            </div>
            )}

            {source === UserIntegrationTypeEnum.deribit && (
            <div>
                <div className="text-xs text-muted-foreground">Valor atual</div>
                <div className="font-medium">
                {currentValue ? `${currentValue.toFixed(4)} BTC` : '-'}
                </div>
            </div>
            )}

            <div>
            <div className="text-xs text-muted-foreground">Valor pago</div>
            <div className="font-medium">
                {buyPriceUsd === null ? '-' : `${formatNumber(buyPriceUsd)} USD`}
            </div>
            </div>
            <div>
            <div className="text-xs text-muted-foreground">Valor atual</div>
            <div className="font-medium">
                {currentValue ? `${formatNumber(currentValue * btcPriceMultiplier)} USD` : '-'}
            </div>
            </div>

            <div>
            <div className="text-xs text-muted-foreground">Data de Compra</div>
            <div className="font-medium">
                {u.buyDate ? formatDate(u.buyDate).split(',')[0] : '-'}
            </div>
            </div>
            <div>
            <div className="text-xs text-muted-foreground"></div>
            <div className="font-medium">
            </div>
            </div>

            {u.sellPrice != null || u.sellDate ? (
            <div className="col-span-2 grid grid-cols-2 gap-3">
                <div>
                <div className="text-xs text-muted-foreground">Preço de venda</div>
                <div className="font-medium">{formatNumber(sellPriceUsd)} USD</div>
                </div>
                <div>
                <div className="text-xs text-muted-foreground">Data da venda</div>
                <div className="text-xs text-muted-foreground font-medium">{formatDate(u.sellDate)}</div>
                </div>
            </div>
            ) : null}

            <div className="col-span-2 mt-2">
            {isActive ? (
                <Button
                variant="outline"
                className={`w-full hover:bg-background hover:border-primary hover:text-primary ${
                    u.status === UserInsurancesStatusEnum.ACTIVE ? 'hover:text-red-500 hover:border-red-500' : ''
                }`}
                onClick={() => handleSellInsurance(u._id || null)}
                disabled={isSubmitting}
                >
                {isSubmitting && selectedInsuranceId === u._id ? (
                    <Check className="w-4 h-4" />
                ) : (
                    <DollarSign className="w-4 h-4" />
                )}
                {isSubmitting && selectedInsuranceId === u._id ? (
                    <span>Processando...</span>
                ) : (
                    <span>Vender seguro</span>
                )}
                </Button>
            ) : (
                <Button variant="outline" className="w-full" disabled>
                {u.sellDate ? 'Seguro vendido' : 'Indisponível para venda'}
                </Button>
            )}
            </div>
        </CardContent>
        </Card>
    );
}
