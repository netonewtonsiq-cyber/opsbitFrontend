'use client';

import { Activity, Calendar, DollarSign, TrendingDown, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormatPriceToUsdCurrencyString } from '@/lib/formatters/currency';
import { IUserOptionStrategyPopulated } from '@/store/userOptionStrategies.store';

interface IProps {
    optionStrategyData: IUserOptionStrategyPopulated['optionStrategyData'];
}

export default function Parameters({ optionStrategyData }: IProps) {
  if (!optionStrategyData) {
    return null;
  }

  const maxExpiration = optionStrategyData.maxExpiration;
  const contractQuantity = optionStrategyData.contractQuantity;
  const maxStructuralRisk = optionStrategyData.maxStructuralRiskUsd;
  const optionType = optionStrategyData.optionType;
  const maxStrikeSoldPut = optionStrategyData.maxStrikeSoldPut;
  const minWeeksBetweenExpirations = optionStrategyData.minWeeksBetweenExpirations;

  return (
    <Card>
        <CardHeader>
            <CardTitle>Parâmetros da Estratégia</CardTitle>
            <CardDescription>Configurações específicas da estratégia.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Vencimento Máximo</p>
                    <p className="font-semibold">{maxExpiration || '—'}</p>
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                    <Activity className="w-4 h-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Quantidade de Contratos</p>
                    <p className="font-semibold">{contractQuantity || '—'}</p>
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                    <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Risco Estrutural Máximo</p>
                    <p className="font-semibold text-red-600">{maxStructuralRisk || '-'}</p>
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <DollarSign className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                <div>
                    <p className="text-xs text-muted-foreground">Tipo de Opção</p>
                    <p className="font-semibold">{optionType || '—'}</p>
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                    <TrendingUp className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Strike Máximo Put Vendida</p>
                    <p className="font-semibold">{maxStrikeSoldPut ? FormatPriceToUsdCurrencyString(maxStrikeSoldPut) : '—'}</p>
                </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                    <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Semanas Mín. Entre Vencimentos</p>
                    <p className="font-semibold">{minWeeksBetweenExpirations ? `${minWeeksBetweenExpirations} semanas` : '—'}
                    </p>
                </div>
            </div>
            </div>
        </CardContent>
    </Card>
  );
}
