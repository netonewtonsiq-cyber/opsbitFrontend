'use client';

import * as React from 'react';

import { Card, CardContent } from '@/components/ui/card';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserInsurancesStore } from '@/store/userInsurances.store';
import { IUserInsurances } from '@/types/UserInsurances';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import { formatNumber } from '@/utils/formatNumber';
import { formatDate } from '@/utils/formatDate';
import { ModeEnum } from '../../SeguroTab/components/ConfigurationsForm';

interface ICustomUserInsurances extends IUserInsurances {
  currentInsuranceData?: Record<string, unknown>;
}

export default function InsurancesHistory() {
  const { userInsurances } = useUserInsurancesStore();
  const { bitcoin } = useBitcoinStore();

  return (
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
  );
}
