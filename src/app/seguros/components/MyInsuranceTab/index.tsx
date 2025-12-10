'use client';

import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserInsurancesStore } from '@/store/userInsurances.store';
import { IUserInsurances, UserInsurancesStatusEnum } from '@/types/UserInsurances';
import { Check, DollarSign, User } from 'lucide-react';
import { ModeEnum } from '../SeguroTab/components/ConfigurationsForm';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

function formatNumber(value?: number | null, digits?: number) {
  if (value === undefined || value === null) return '-';
  const maximumFractionDigits = (typeof digits === 'number' && digits >= 0) ? digits : 2;
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits }).format(value);
}

function formatDate(value?: Date | string) {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('pt-BR');
}

interface ICustomUserInsurances extends IUserInsurances {
  currentInsuranceData?: Record<string, unknown>;
}

export default function MyInsuranceTab() {
  const { userInsurances, isLoading, get, sell } = useUserInsurancesStore();
  const [openSellId, setOpenSellId] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [isSellSuccessOpen, setIsSellSuccessOpen] = React.useState<boolean>(false);
  const { bitcoin, get: getBitcoin } = useBitcoinStore();

  const selectedInsurance: ICustomUserInsurances | null = React.useMemo(() => {
    return userInsurances.find((x) => x._id === openSellId) || null;
  }, [openSellId, userInsurances]);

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

  React.useEffect(() => {
    get();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!bitcoin) {
      getBitcoin();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bitcoin]);

  return (
    <div className="space-y-4">
      <hr className="mb-6 mt-8" />
      <div className="mb-4">
        <h2 className="text-md font-bold">Meus Seguros</h2>
        <p className="text-sm text-muted-foreground">Acompanhe os seguros comprados.</p>
      </div>

      {isLoading && (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={`skeleton-${i}`}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      {(!isLoading && userInsurances.filter(item => item.isActive).length === 0) && (
        <div className="rounded-md border p-6 text-center text-muted-foreground">Nenhum seguro encontrado</div>
      )}
      
      {(!isLoading && userInsurances.filter(item => item.isActive).length > 0) && (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {userInsurances.filter(item => item.isActive).map((u: ICustomUserInsurances) => {
            const data = (u.insuranceData || {}) as {
              instrument_name?: string;
              underlying_index?: string;
              volume?: number;
            };
            const instrument = data?.instrument_name;
            const parts = instrument?.split('-') || [];
            const expiryCode = parts[1];
            const expiryDate = parseDeribitExpiry(expiryCode);
            const remainingDays = getRemainingDaysUntil(expiryDate);
            const targetStr = parts[2];
            const targetUsd = targetStr !== undefined ? Number(targetStr) : NaN;
            const buyPriceUsd = u.buyPrice != null && bitcoin?.btcUsd != null ? u.buyPrice * bitcoin.btcUsd : null;
            const pricePerDay = buyPriceUsd != null && remainingDays != null ? buyPriceUsd / remainingDays : null;
            const sellPriceUsd = u.sellPrice != null && bitcoin?.btcUsd != null ? u.sellPrice * bitcoin.btcUsd : null;
            const isActive = true; //|| (u.status === UserInsurancesStatusEnum.ACTIVE && !u.sellDate);

            const source = u.source === UserIntegrationTypeEnum.deribit
                ? UserIntegrationTypeEnum.deribit
                : UserIntegrationTypeEnum.bybit;
              
            const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
              ? (bitcoin?.btcUsd ?? 0)
              : 1;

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
                      {((u.currentInsuranceData as unknown as Record<string, number>).bid_price && btcPriceMultiplier && u?.contractsBought) ? `${formatNumber((u.currentInsuranceData as unknown as Record<string, number>).bid_price * btcPriceMultiplier * u.contractsBought)} USD` : '-'}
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
                    <div className="font-medium">{data?.underlying_index || '-'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Fonte</div>
                    <div className="font-medium">{u.source || '-'}</div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground">Valor pago</div>
                    <div className="font-medium">
                      {u.buyPrice === null ? '-' : `${u.buyPrice?.toFixed(4)} BTC`}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Valor atual</div>
                    <div className="font-medium">
                      {((u.currentInsuranceData as unknown as Record<string, number>).bid_price && u?.contractsBought) ? `${((u.currentInsuranceData as unknown as Record<string, number>).bid_price * u.contractsBought).toFixed(4)} BTC` : '-'}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground">Valor pago</div>
                    <div className="font-medium">
                      {buyPriceUsd === null ? '-' : `${formatNumber(buyPriceUsd)} USD`}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Valor atual</div>
                    <div className="font-medium">
                      {((u.currentInsuranceData as unknown as Record<string, number>).bid_price && btcPriceMultiplier && u?.contractsBought) ? `${formatNumber((u.currentInsuranceData as unknown as Record<string, number>).bid_price * btcPriceMultiplier * u.contractsBought)} USD` : '-'}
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
                        onClick={() => setOpenSellId(u._id || null)}
                        disabled={isSubmitting}
                      >
                        {isSubmitting && openSellId === u._id ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <DollarSign className="w-4 h-4" />
                        )}
                        {isSubmitting && openSellId === u._id ? (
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
          })}
        </div>
      )}

      {
        (!isLoading && userInsurances.length > 0) && (
          <>
            <div className="mb-4 mt-8">
              <h3 className="text-md font-semibold">Histórico</h3>
              <p className="text-sm text-muted-foreground">Resumo das operações de seguro</p>
            </div>
            <Card className="w-full">
              <CardContent className="p-4">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-xs text-muted-foreground text-left">
                        <th className="py-2 px-3">Vencimento</th>
                        <th className="py-2 px-3">Strike</th>
                        <th className="py-2 px-3">Contratos</th>
                        <th className="py-2 px-3">Data da Compra</th>
                        <th className="py-2 px-3">Valor Pago</th>
                        <th className="py-2 px-3">Valor de Venda</th>
                        <th className="py-2 px-3">Data da Venda</th>
                        <th className="py-2 px-3">Lucro/Prejuízo</th>
                        <th className="py-2 px-3">Alvo (Valor de Liquidação)</th>
                        <th className="py-2 px-3">Total de Garantias</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {userInsurances.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()).map((u: ICustomUserInsurances) => {                        
                        const data = (u.insuranceData || {}) as { instrument_name?: string; volume?: number; symbol?: string; };

                        const source =  (data.instrument_name || data.symbol || '').endsWith('-USDT')
                          ? UserIntegrationTypeEnum.bybit
                          : UserIntegrationTypeEnum.deribit;

                        const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
                          ? (bitcoin?.btcUsd ?? 0)
                          : 1;

                        const parts = (data.instrument_name || data.symbol || '').split('-');
                        const expiryCode = parts[1] || '-';
                        const targetStr = parts[2];
                        const targetUsd = targetStr ? Number(targetStr) : NaN;
                        const contracts = (u as unknown as Record<string, number>).contracts ?? (u as unknown as Record<string, number>).contractsBought ?? data.volume ?? 0;
                        const buyPriceUsd = u.buyPrice != null && btcPriceMultiplier ? u.buyPrice * btcPriceMultiplier : null;
                        const sellPriceUsd = u.sellPrice != null && btcPriceMultiplier ? u.sellPrice * btcPriceMultiplier : null;
                        // Show valorVenda only when the insurance was sold (sellDate or explicit sellPrice)
                        const wasSold = !!u.sellDate || u.sellPrice != null;
                        const valorVenda = wasSold ? sellPriceUsd : null;
                        // Profit/loss only meaningful when sold (uses sellPrice)
                        const lucro = wasSold && valorVenda != null && buyPriceUsd != null ? valorVenda - buyPriceUsd : null;
                        const settlementPriceUsd = u?.analysisInfos?.settlementPriceUsd ? u.analysisInfos.settlementPriceUsd : null;
                        const totalGuarantees = u?.analysisInfos?.totalGuarantees ? u.analysisInfos.totalGuarantees : null;
                        const mode = u?.analysisInfos?.mode ? u.analysisInfos.mode : null;

                        return (
                          <tr key={u._id} className="hover:bg-muted/50">
                            <td className="py-2 px-3 align-top">
                              {expiryCode || '-'}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {Number.isNaN(targetUsd) ? '-' : `${formatNumber(targetUsd)} USD`}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {contracts ? formatNumber(contracts) : '-'}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {formatDate((u as Record<string, string>).buyDate)}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {buyPriceUsd == null ? '-' : `${formatNumber(buyPriceUsd)} USD`}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {valorVenda == null ? '-' : `${formatNumber(valorVenda)} USD`}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {wasSold ? formatDate((u as unknown as Record<string, string>).sellDate) : '-'}
                            </td>
                            <td className={`py-2 px-3 align-top ${lucro != null ? (lucro >= 0 ? 'text-green-600' : 'text-red-600') : ''}`}>
                              {lucro == null ? '-' : `${formatNumber(lucro)} USD`}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {settlementPriceUsd ? `${formatNumber(settlementPriceUsd, 0)} USD` : '-'}
                            </td>
                            <td className="py-2 px-3 align-top">
                              {(mode && totalGuarantees) ? `${formatNumber(totalGuarantees)} ${mode === ModeEnum.USD_M_ORDENS ? 'usd' : 'sats'}` : '-'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )
      }

      <Dialog open={!!openSellId} onOpenChange={(o) => !isSubmitting && setOpenSellId(o ? openSellId : null)}>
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
            };
            const instrument = data?.instrument_name;
            const parts = instrument?.split('-') || [];
            const expiryCode = parts[1];
            const expiryDate = parseDeribitExpiry(expiryCode);
            const remainingDays = getRemainingDaysUntil(expiryDate);
            const targetStr = parts[2];
            const targetUsd = targetStr !== undefined ? Number(targetStr) : NaN;
            const buyPriceUsd =
              selectedInsurance?.buyPrice != null && bitcoin?.btcUsd != null
                ? selectedInsurance.buyPrice * bitcoin.btcUsd * 0.9
                : null;
            const pricePerDay =
              buyPriceUsd != null && remainingDays != null ? (buyPriceUsd / remainingDays) * 0.9 : null;
            // const perContractPriceUsd = (buyPriceUsd != null && contracts) ? buyPriceUsd / contracts : null;

            const source = selectedInsurance?.source === UserIntegrationTypeEnum.deribit
                ? UserIntegrationTypeEnum.deribit
                : UserIntegrationTypeEnum.bybit;
              
            const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
              ? (bitcoin?.btcUsd ?? 0)
              : 1;

            return (
              <div className="space-y-3 text-sm">
                {/* <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Índice</span>
                  <span className="font-medium">{data?.underlying_index || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Vencimento</span>
                  <span className="font-medium">{expiryCode || '-'}</span>
                </div> */}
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
                    {((selectedInsurance?.currentInsuranceData as unknown as Record<string, number>)?.bid_price && btcPriceMultiplier && selectedInsurance?.contractsBought) ? `${formatNumber((selectedInsurance.currentInsuranceData as unknown as Record<string, number>).bid_price * btcPriceMultiplier * selectedInsurance.contractsBought)} USD` : '-'}
                    {/* {buyPriceUsd === null ? '-' : `${formatNumber(buyPriceUsd)} USD`} */}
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
            <Button variant="secondary" onClick={() => setOpenSellId(null)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button
              onClick={async () => {
                if (!openSellId) return;
                try {
                  setIsSubmitting(true);
                  const ok = await sell({ _id: openSellId });
                  if (ok) {
                    setOpenSellId(null);
                    setIsSellSuccessOpen(true);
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

      <Dialog open={isSellSuccessOpen} onOpenChange={setIsSellSuccessOpen}>
        <DialogContent>
          <DialogHeader className="flex items-center justify-center">
            <Check className="w-20 h-20 mr-2 text-primary" />
            <DialogTitle>Venda concluída</DialogTitle>
            <DialogDescription>Seu seguro foi vendido com sucesso.</DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button onClick={() => setIsSellSuccessOpen(false)}>Ok</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
