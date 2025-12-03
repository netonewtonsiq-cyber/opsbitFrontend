'use client';

import { Activity } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FormatBTCToUsdCurrencyString } from '@/lib/formatters/currency';
import { IUserOptionStrategyPopulated } from '@/store/userOptionStrategies.store';

interface IProps {
    btcPriceMultiplier: number;
    btcPriceDivisor: number;
    strategy?: IUserOptionStrategyPopulated
}

export default function RollingHistory({ strategy, btcPriceMultiplier, btcPriceDivisor }: IProps) {
  if (!strategy?.profits?.length) {
    return null;
  }

  const profits = strategy.profits || [];
  profits.sort((a, b) => b.rollNumber - a.rollNumber);

  const totalOfRollings = profits.length;
  const totalProfitBtc = profits.reduce((acc, p) => acc + p.profit/btcPriceDivisor, 0).toFixed(8); // Lucro Total (BTC)
  const totalProfitUsd = FormatBTCToUsdCurrencyString(profits.reduce((acc, p) => acc + p.profit, 0), btcPriceMultiplier); // Lucro Total (BTC)
  const averageProfitBtc = (profits.reduce((acc, p) => acc + p.profit/btcPriceDivisor, 0) / profits.length).toFixed(8); // Lucro Médio (BTC)
  const averageProfitUsd = FormatBTCToUsdCurrencyString(profits.reduce((acc, p) => acc + p.profit, 0) / profits.length, btcPriceMultiplier); // Lucro Médio (USD)

    const formatRollDate = (date: Date) => {
        const options = {
            day: '2-digit' as "2-digit" | "numeric",
            month: '2-digit' as "2-digit" | "numeric",
            year: 'numeric' as "2-digit" | "numeric",
            hour: '2-digit' as "2-digit" | "numeric",
            minute: '2-digit' as "2-digit" | "numeric",
        }

        return new Date(date).toLocaleDateString('pt-BR', options);
    }

  return (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Histórico de Rolagens
            </CardTitle>
            <CardDescription>Detalhes de cada rolagem executada e seus respectivos lucros.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
                    <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                        <p className="text-sm text-muted-foreground mb-1">Total de Rolagens</p>
                        <p className="text-2xl font-bold">{totalOfRollings}</p>
                    </div>
                    <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                        <p className="text-sm text-muted-foreground mb-1">Lucro Total (BTC)</p>
                        <p className="text-2xl font-bold text-green-600">{totalProfitBtc} BTC</p>
                    </div>
                    <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                        <p className="text-sm text-muted-foreground mb-1">Lucro Total (USD)</p>
                        <p className="text-2xl font-bold text-green-600">{totalProfitUsd}</p>
                    </div>
                </div>

                {/* Rolling History Table */}
                <div className="rounded-md border">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Roll #</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead>Instrumento</TableHead>
                        <TableHead>Quantidade</TableHead>
                        <TableHead>Lucro (BTC)</TableHead>
                        <TableHead>Lucro (USD)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {profits.map((profit) => (
                            <TableRow key={profit._id || profit.rollNumber}>
                                <TableCell className="font-medium">
                                    #{profit.rollNumber}
                                </TableCell>
                                <TableCell>
                                    {formatRollDate(profit.rollDate)}
                                </TableCell>
                                <TableCell className="font-mono text-sm">
                                    {profit.instrument_name}
                                </TableCell>
                                <TableCell>
                                    {profit.amount}
                                </TableCell>
                                <TableCell>
                                    <span className={`font-medium ${profit.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {profit.profit >= 0 ? '+' : ''}
                                        {(profit.profit / btcPriceDivisor).toFixed(8)} BTC
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <span className={`font-medium ${profit.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {FormatBTCToUsdCurrencyString(profit.profit, btcPriceMultiplier)}
                                    </span>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>

                {/* Average Profit */}
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground mb-1">Lucro Médio por Rolagem</p>
                            <p className="text-lg font-bold text-blue-600">{averageProfitBtc} BTC</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-muted-foreground mb-1">Em USD</p>
                            <p className="text-lg font-bold text-blue-600">{averageProfitUsd}</p>
                        </div>
                    </div>
                </div>
            </div>
        </CardContent>
    </Card>
  )
}
