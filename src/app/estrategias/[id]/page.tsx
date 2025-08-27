'use client';

import { ArrowLeft, Edit3, Save, X } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { IUserOptionStrategies, IUserOptionStrategiesTravaHorizontalData } from '@/types/UserOptionStrategies';
import { toast } from 'sonner';

export default function EstrategiaDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const strategyId = params.id as string;

  const { getById, updateRollingConfig, isLoading: isUpdating } = useUserOptionStrategiesStore();
  const { get: getTypes, optionStrategiesTypes } = useOptionStrategiesTypesStore();

  const [strategy, setStrategy] = useState<IUserOptionStrategies | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditingRolling, setIsEditingRolling] = useState(false);
  const [rollingConfig, setRollingConfig] = useState<IUserOptionStrategiesTravaHorizontalData['rolling']>({
    mode: 'AUTOMATIC',
    frequency: 'DAILY',
    valueUsd: 0,
    sendMessage: false,
    minDaysBeforeExpiration: 0,
    isPartial: false,
    isManual: false,
  });

  // Load strategy data
  useEffect(() => {
    const loadStrategy = async () => {
      setIsLoading(true);
      const strategyData = await getById(strategyId);
      if (strategyData) {
        setStrategy(strategyData);
        if (strategyData.optionStrategyData?.rolling) {
          setRollingConfig(strategyData.optionStrategyData.rolling);
        }
      } else {
        toast.error('Estratégia não encontrada');
        router.push('/estrategias');
      }
      setIsLoading(false);
    };

    if (strategyId) {
      loadStrategy();
    }
  }, [strategyId, getById, router]);

  // Load strategy types if not already loaded
  useEffect(() => {
    if (optionStrategiesTypes.length === 0) {
      getTypes();
    }
  }, [optionStrategiesTypes.length, getTypes]);

  const handleSaveRolling = async () => {
    const success = await updateRollingConfig(strategyId, rollingConfig);
    if (success) {
      toast.success('Configuração de rolling atualizada com sucesso');
      setIsEditingRolling(false);
      // Reload strategy data
      const updatedStrategy = await getById(strategyId);
      if (updatedStrategy) {
        setStrategy(updatedStrategy);
      }
    }
  };

  const handleCancelEdit = () => {
    if (strategy?.optionStrategyData?.rolling) {
      setRollingConfig(strategy.optionStrategyData.rolling);
    }
    setIsEditingRolling(false);
  };

  const getStrategyTypeName = () => {
    if (!strategy?.optionStrategyTypeId) return 'Estratégia';
    const type = optionStrategiesTypes.find((t) => t._id === strategy.optionStrategyTypeId);
    return type?.name || 'Estratégia';
  };

  const getStatusDisplay = (status?: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'Ativa';
      case 'INACTIVE':
        return 'Inativa';
      case 'PENDING':
        return 'Pendente';
      case 'ERROR':
        return 'Erro';
      default:
        return '—';
    }
  };

  const getModeDisplay = (mode: string) => {
    switch (mode) {
      case 'AUTOMATIC':
        return 'Automático';
      case 'MANUAL':
        return 'Manual';
      default:
        return mode;
    }
  };

  const getFrequencyDisplay = (frequency: string) => {
    switch (frequency) {
      case 'DAILY':
        return 'Diário';
      case 'WEEKLY':
        return 'Semanal';
      case 'BIWEEKLY':
        return 'Quinzenal';
      case 'MONTHLY':
        return 'Mensal';
      default:
        return frequency;
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="mb-6 flex items-center gap-4">
          <Skeleton className="h-6 w-6" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!strategy) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="text-center">
          <p className="text-muted-foreground">Estratégia não encontrada</p>
          <Button asChild className="mt-4">
            <Link href="/estrategias">
              <ArrowLeft /> Voltar às estratégias
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/estrategias">
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">{getStrategyTypeName()}</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Criada em {strategy.createdAt ? new Date(strategy.createdAt).toLocaleDateString('pt-BR') : '—'}
          </p>
        </div>
      </header>

      <div className="space-y-6">
        {/* Strategy Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
            <CardDescription>Dados básicos da estratégia.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <Label className="text-sm font-medium">Status</Label>
                <p className="text-sm text-muted-foreground">{getStatusDisplay(strategy.status)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Ativa</Label>
                <p className="text-sm text-muted-foreground">{strategy.isActive ? 'Sim' : 'Não'}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Habilitada</Label>
                <p className="text-sm text-muted-foreground">{strategy.isEnabled ? 'Sim' : 'Não'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Strategy Parameters */}
        {strategy.optionStrategyData && (
          <Card>
            <CardHeader>
              <CardTitle>Parâmetros da Estratégia</CardTitle>
              <CardDescription>Configurações específicas da estratégia.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Label className="text-sm font-medium">Vencimento Máximo</Label>
                  <p className="text-sm text-muted-foreground">{strategy.optionStrategyData.maxExpiration || '—'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Quantidade de Contratos</Label>
                  <p className="text-sm text-muted-foreground">{strategy.optionStrategyData.contractQuantity || '—'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Risco Estrutural Máximo (USD)</Label>
                  <p className="text-sm text-muted-foreground">
                    {strategy.optionStrategyData.maxStructuralRiskUsd || '—'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Tipo de Opção</Label>
                  <p className="text-sm text-muted-foreground">{strategy.optionStrategyData.optionType || '—'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Strike Máximo Put Vendida</Label>
                  <p className="text-sm text-muted-foreground">{strategy.optionStrategyData.maxStrikeSoldPut || '—'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Semanas Mínimas Entre Vencimentos</Label>
                  <p className="text-sm text-muted-foreground">
                    {strategy.optionStrategyData.minWeeksBetweenExpirations || '—'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rolling Configuration */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Configuração de Rolling</CardTitle>
                <CardDescription>Configure as regras de rolling para a estratégia.</CardDescription>
              </div>
              {!isEditingRolling && (
                <Button variant="outline" size="sm" onClick={() => setIsEditingRolling(true)}>
                  <Edit3 /> Editar
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isEditingRolling ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="rollingMode">Modo de rolling</Label>
                    <Select
                      value={rollingConfig.mode}
                      onValueChange={(value) =>
                        setRollingConfig({ ...rollingConfig, mode: value as 'AUTOMATIC' | 'MANUAL' })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o modo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AUTOMATIC">Automático</SelectItem>
                        <SelectItem value="MANUAL">Manual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="rollingFrequency">Frequência</Label>
                    <Select
                      value={rollingConfig.frequency}
                      onValueChange={(value) =>
                        setRollingConfig({
                          ...rollingConfig,
                          frequency: value as 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY',
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a frequência" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DAILY">Diário</SelectItem>
                        <SelectItem value="WEEKLY">Semanal</SelectItem>
                        <SelectItem value="BIWEEKLY">Quinzenal</SelectItem>
                        <SelectItem value="MONTHLY">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="rollingValueUsd">Valor USD</Label>
                    <Input
                      id="rollingValueUsd"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="100"
                      value={rollingConfig.valueUsd}
                      onChange={(e) =>
                        setRollingConfig({ ...rollingConfig, valueUsd: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="minDaysBeforeExpiration">Dias mínimos antes do vencimento</Label>
                    <Input
                      id="minDaysBeforeExpiration"
                      type="number"
                      min="0"
                      placeholder="7"
                      value={rollingConfig.minDaysBeforeExpiration}
                      onChange={(e) =>
                        setRollingConfig({
                          ...rollingConfig,
                          minDaysBeforeExpiration: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="sendMessage"
                      checked={rollingConfig.sendMessage}
                      onCheckedChange={(checked) => setRollingConfig({ ...rollingConfig, sendMessage: checked })}
                    />
                    <Label htmlFor="sendMessage">Enviar mensagem</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isPartial"
                      checked={rollingConfig.isPartial}
                      onCheckedChange={(checked) => setRollingConfig({ ...rollingConfig, isPartial: checked })}
                    />
                    <Label htmlFor="isPartial">Rolling parcial</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isManual"
                      checked={rollingConfig.isManual}
                      onCheckedChange={(checked) => setRollingConfig({ ...rollingConfig, isManual: checked })}
                    />
                    <Label htmlFor="isManual">Controle manual</Label>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleSaveRolling} disabled={isUpdating}>
                    <Save /> {isUpdating ? 'Salvando...' : 'Salvar'}
                  </Button>
                  <Button variant="outline" onClick={handleCancelEdit}>
                    <X /> Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Label className="text-sm font-medium">Modo</Label>
                  <p className="text-sm text-muted-foreground">{getModeDisplay(rollingConfig.mode)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Frequência</Label>
                  <p className="text-sm text-muted-foreground">{getFrequencyDisplay(rollingConfig.frequency)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Valor USD</Label>
                  <p className="text-sm text-muted-foreground">${rollingConfig.valueUsd}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Dias Mínimos Antes do Vencimento</Label>
                  <p className="text-sm text-muted-foreground">{rollingConfig.minDaysBeforeExpiration} dias</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Enviar Mensagem</Label>
                  <p className="text-sm text-muted-foreground">{rollingConfig.sendMessage ? 'Sim' : 'Não'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Rolling Parcial</Label>
                  <p className="text-sm text-muted-foreground">{rollingConfig.isPartial ? 'Sim' : 'Não'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Controle Manual</Label>
                  <p className="text-sm text-muted-foreground">{rollingConfig.isManual ? 'Sim' : 'Não'}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
