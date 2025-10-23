'use client';

import { Activity, BarChart3, DollarSign, Shield, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';

import UserOptionStrategiesAPI from '@/api/UserOptionStrategies';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormatPriceToBrlCurrencyString } from '@/lib/formatters/currency';
import { useBitcoinStore } from '@/store';
import { IResultsData } from '@/types/Results';

export default function ResultadosPage() {
  const { bitcoin } = useBitcoinStore();

  const [results, setResults] = useState<IResultsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await UserOptionStrategiesAPI.getResults();
        setResults(response.data);
      } catch (err) {
        console.error('Error fetching results:', err);
        setError('Erro ao carregar os resultados');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando resultados...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Nenhum resultado encontrado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold leading-none tracking-tight">Resultados</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Visão geral dos lucros e riscos de todas as suas estratégias ativas
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {/* Total Profit Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lucro Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${results.totalProfit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {FormatPriceToBrlCurrencyString(results.totalProfit * (bitcoin?.btcUsd ?? 0))}
            </div>
            <p className="text-xs text-muted-foreground">
              {results?.profitPercentage?.toFixed(2) || 0}% sobre o investimento inicial
            </p>
          </CardContent>
        </Card>

        {/* Total Risk Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Risco Atual Total</CardTitle>
            <Shield className="h-4 w-4 text-orange-300" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-300">
              {FormatPriceToBrlCurrencyString(results.totalRisk)}
            </div>
            <p className="text-xs text-muted-foreground">{results?.riskPercentage?.toFixed(2) || 0}% do risco máximo</p>
          </CardContent>
        </Card>

        {/* Initial Investment Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investimento Inicial</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{FormatPriceToBrlCurrencyString(results.totalInitialCost)}</div>
            <p className="text-xs text-muted-foreground">Capital investido em todas as estratégias</p>
          </CardContent>
        </Card>

        {/* Active Strategies Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estratégias Ativas</CardTitle>
            <Activity className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{results.activeStrategiesCount}</div>
            <p className="text-xs text-muted-foreground">{results.enabledStrategiesCount} habilitadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        {/* Profit vs Risk Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Resumo de Performance
            </CardTitle>
            <CardDescription>Comparação entre lucros e riscos atuais</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Lucro Total</span>
                <span className={`text-sm font-bold ${results?.totalProfit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {FormatPriceToBrlCurrencyString(results.totalProfit * (bitcoin?.btcUsd ?? 0))}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Lucro Médio por Rolagem</span>
                <span
                  className={`text-sm font-bold ${
                    results?.averageProfitPerRoll >= 0 ? 'text-green-600' : 'text-red-500'
                  }`}
                >
                  {FormatPriceToBrlCurrencyString((results?.averageProfitPerRoll ?? 0) * (bitcoin?.btcUsd ?? 0))}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total de Rolagens</span>
                <span className="text-sm font-bold text-blue-600">{results?.totalOfRolls ?? 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Risco Atual</span>
                <span className="text-sm font-bold text-orange-300">
                  {FormatPriceToBrlCurrencyString(results.totalRisk)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Investimento Inicial</span>
                <span className="text-sm font-bold">
                  {FormatPriceToBrlCurrencyString(results.totalInitialCost * (bitcoin?.btcUsd ?? 0))}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Risco Máximo</span>
                <span className="text-sm font-bold text-red-500">
                  {FormatPriceToBrlCurrencyString(results.totalMaxRisk)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Strategy Status Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Status das Estratégias</CardTitle>
            <CardDescription>Distribuição das estratégias por status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total de Estratégias</span>
                <span className="text-sm font-bold">{results.activeStrategiesCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Estratégias Habilitadas</span>
                <span className="text-sm font-bold text-green-600">{results.enabledStrategiesCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Estratégias Desabilitadas</span>
                <span className="text-sm font-bold text-gray-600">
                  {results.activeStrategiesCount - results.enabledStrategiesCount}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Taxa de Ativação</span>
                <span className="text-sm font-bold">
                  {results.activeStrategiesCount > 0
                    ? ((results.enabledStrategiesCount / results.activeStrategiesCount) * 100).toFixed(1)
                    : 0}
                  %
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profits Section */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        {/* Highest Profit Card */}
        {results.highestProfit && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Maior Lucro em uma Rolagem
              </CardTitle>
              <CardDescription>Melhor resultado obtido até agora</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Lucro</span>
                  <span className="text-2xl font-bold text-green-600">
                    {FormatPriceToBrlCurrencyString(results.highestProfit.profit * (bitcoin?.btcUsd ?? 0))}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Rolagem #</span>
                  <span className="text-sm font-medium">{results.highestProfit.rollNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Quantidade</span>
                  <span className="text-sm font-medium">{results.highestProfit.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Data</span>
                  <span className="text-sm font-medium">
                    {new Date(results.highestProfit.rollDate).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground truncate">{results.highestProfit.instrument_name}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Last 15 Profits Card */}
        {results.last15Profits && results.last15Profits.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Histórico de Rolagens
              </CardTitle>
              <CardDescription>Últimas 15 rolagens realizadas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-h-[400px] overflow-y-auto space-y-2">
                {results.last15Profits.map((profit, index) => (
                  <div key={`${profit.strategyId}-${profit.rollNumber}-${index}`} className="border rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-sm font-medium">Rolagem #{profit.rollNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(profit.rollDate).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <span className={`text-sm font-bold ${profit.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {FormatPriceToBrlCurrencyString(profit.profit * (bitcoin?.btcUsd ?? 0))}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>Qtd: {profit.amount.toFixed(2)}</span>
                      <span className="truncate max-w-[180px]" title={profit.instrument_name}>
                        {profit.instrument_name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Individual Strategies Table */}
      {/* {results?.strategies?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Estratégias Individuais</CardTitle>
            <CardDescription>Detalhes de cada estratégia ativa</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Status</th>
                    <th className="text-left py-3 px-4 font-medium">Lucro Atual</th>
                    <th className="text-left py-3 px-4 font-medium">Risco Atual</th>
                    <th className="text-left py-3 px-4 font-medium">Investimento</th>
                    <th className="text-left py-3 px-4 font-medium">Risco Máximo</th>
                    <th className="text-left py-3 px-4 font-medium">Criada em</th>
                  </tr>
                </thead>
                <tbody>
                  {results.strategies.map((strategy) => (
                    <tr key={strategy._id} className="border-b">
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            strategy.isEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {strategy.isEnabled ? 'Ativa' : 'Inativa'}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-4 font-medium ${
                          strategy.currentProfit >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {FormatPriceToBrlCurrencyString(strategy.currentProfit)}
                      </td>
                      <td className="py-3 px-4 text-orange-600 font-medium">
                        {FormatPriceToBrlCurrencyString(strategy.currentRisk)}
                      </td>
                      <td className="py-3 px-4">{FormatPriceToBrlCurrencyString(strategy.initialCost)}</td>
                      <td className="py-3 px-4 text-red-600 font-medium">
                        {FormatPriceToBrlCurrencyString(strategy.riskMax)}
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {new Date(strategy.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )} */}
    </div>
  );
}
