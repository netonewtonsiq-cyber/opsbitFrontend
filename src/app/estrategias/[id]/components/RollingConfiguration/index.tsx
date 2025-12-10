'use client';

import { Edit3, InfoIcon, Save, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { IRollingEstimate, IUserOptionStrategyPopulated, useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { RollingFrequencyEnum, RollingModeEnum } from '@/types/UserOptionStrategies';
import IUserOptionStrategiesTravaHorizontalData from '@/types/UserOptionStrategies/strategies/TravaHorizontal';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useInsurancesStore } from '@/store';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';


interface IProps {
    rollingEstimate: IRollingEstimate | null;
    btcPriceMultiplier: number;
    source?: UserIntegrationTypeEnum;
    strategy: IUserOptionStrategyPopulated
    strategyId: string;
    onSuccess: () => void;
}

export default function RollingConfiguration({ source, rollingEstimate, strategy, strategyId, onSuccess }: IProps) {
  const {
    updateRollingConfig,
    updateDifferentStrikeConfig,
    isLoading: isUpdating,
  } = useUserOptionStrategiesStore();

  const { get: getInsurances, insurances } = useInsurancesStore();

  const [isEditingRolling, setIsEditingRolling] = useState(false);
  const [rollingConfig, setRollingConfig] = useState<IUserOptionStrategiesTravaHorizontalData['rolling']>({
    mode: RollingModeEnum.MANUAL,
    frequency: RollingFrequencyEnum.WEEKLY,
    valueUsd: 0,
    sendMessage: false,
    minDaysBeforeExpiration: 0,
    isPartial: false,
    apregoamento: {
      enabled: false,
      targetProfit: 0,
      maxWaitTime: 24,
      fallbackToMarket: true,
    },
  });
  const [differentStrikeConfiguration, setDifferentStrikeConfiguration] = useState<{ isActive: boolean; date: string; strike: string; }>();
  const [insurancesOptionsByDate, setInsurancesOptionsByDate] = useState<{ date: string; strikes: string[] }[]>([]);

  // Get instrument names from both rolling estimate positions and strategy balance for real-time price updates
  const instrumentNames = useMemo(() => {
    const instruments = new Set<string>();

    // Add instruments from rolling estimate positions
    if (rollingEstimate?.positions) {
      rollingEstimate.positions.forEach((position) => {
        instruments.add(position.instrument_name);
      });
    }

    // Add instruments from strategy balance (active positions)
    if (strategy?.balance) {
      strategy.balance.forEach((position) => {
        instruments.add(position.instrument_name);
      });
    }

    return Array.from(instruments);
  }, [rollingEstimate?.positions, strategy?.balance]);

  useEffect(() => {
    if (strategy && strategy.optionStrategyData && strategy.optionStrategyData.rolling) {
        setRollingConfig(strategy.optionStrategyData.rolling);
    }

    if (strategy && strategy.differentStrikeConfiguration) {
          const { isActive = false, instrumentName = '' } = strategy.differentStrikeConfiguration;
          const parts = (instrumentName && instrumentName.length > 0) ? instrumentName.split('-') : ['', '', '', ''];
          const date = parts[1];
          const strike = parts[2];
          setDifferentStrikeConfiguration({ isActive, date, strike });
    }
  }, [strategy]);

  useEffect(() => {
    if (isEditingRolling) {
      const instrumentsExpiration = instrumentNames.map(name => new Date(name.split('-')[1]).getTime());
      const nearestExpiration = (!!instrumentsExpiration && instrumentsExpiration.length > 0)
        ? instrumentsExpiration.sort((a, b) => a - b)[0]
        : new Date().getTime();

      getInsurances({
        limit: 1000,
        source,
        dateField: 'parsed.expiryTimestamp',
        dateFrom: new Date(nearestExpiration).toISOString(),
        search: '0-P',
        sortField: 'parsed.expiryTimestamp',
        sortOrder: 'asc',
      });
    }
  }, [isEditingRolling, instrumentNames]);

  useEffect(() => {
    const strikesByDate: Record<string, string[]> = {};

    insurances.forEach(insurance => {
      const instrumentName = insurance.data?.instrument_name || insurance.parsed?.instrument_name;
      if (!instrumentName) return null;
      const parts = instrumentName.split('-');
      const date = parts[1];
      const strike = parts[2];

      if (new Date(date).getDay() !== 5) return;

      if (!strikesByDate[date]) strikesByDate[date] = [];
      strikesByDate[date].push(strike);
      strikesByDate[date].sort((a, b) => parseInt(a) - parseInt(b));
    });

    setInsurancesOptionsByDate(Object.keys(strikesByDate).map(date => ({ date, strikes: strikesByDate[date] })));    
  }, [insurances])

  const handleSaveRolling = async () => {
    const instrumentDate = differentStrikeConfiguration?.date;
    const instrumentStrike = differentStrikeConfiguration?.strike;

    const instrumentNameSuffix = source === UserIntegrationTypeEnum.bybit ? '-USDT' : '';
  
    const differentStrikeConfigurationPayload = {
      isActive: differentStrikeConfiguration?.isActive || false,
      instrumentName: (instrumentDate && instrumentStrike) ? `BTC-${instrumentDate}-${instrumentStrike}-P${instrumentNameSuffix}` : ''
    }

    const success = await updateRollingConfig(strategyId, rollingConfig);
    const successUpdatingDifferentStrike = await updateDifferentStrikeConfig(strategyId, differentStrikeConfigurationPayload);

    if (success && successUpdatingDifferentStrike) {
      toast.success('Configuração de rolling atualizada com sucesso');
      setIsEditingRolling(false);
      onSuccess();
    }
  };

  const handleCancelEdit = () => {
    if (strategy?.optionStrategyData?.rolling) {
      setRollingConfig(strategy.optionStrategyData.rolling);
    }
  
    if (strategy?.differentStrikeConfiguration) {
      const { isActive = false, instrumentName = '' } = strategy.differentStrikeConfiguration;
      const parts = (instrumentName && instrumentName.length > 0) ? instrumentName.split('-') : ['', '', '', ''];
      const date = parts[1];
      const strike = parts[2];
      setDifferentStrikeConfiguration({ isActive, date, strike });
    } else {
      setDifferentStrikeConfiguration({ isActive: false, date: '', strike: '' });
    }
  
    setIsEditingRolling(false);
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

  return (      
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
                    value={rollingConfig?.mode}
                    onValueChange={(value) =>
                        setRollingConfig((prev) => ({ ...prev, mode: value as RollingModeEnum }))
                    }
                    >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o modo" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={RollingModeEnum.AUTOMATIC}>Automático</SelectItem>
                        <SelectItem value={RollingModeEnum.MANUAL}>Manual</SelectItem>
                    </SelectContent>
                    </Select>
                </div>

                {/* <div className="grid gap-2">
                <Label htmlFor="rollingFrequency">Frequência</Label>
                <Select
                    value={rollingConfig?.frequency}
                    onValueChange={(value) =>
                    setRollingConfig((prev) => ({
                        ...prev,
                        frequency: value as RollingFrequencyEnum,
                    }))
                    }
                >
                    <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione a frequência" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value="DAILY">Diário</SelectItem>
                    <SelectItem value="WEEKLY">Semanal</SelectItem>
                    <SelectItem value="BIWEEKLY">Quinzenal</SelectItem>
                    <SelectItem value="MONTHLY">Mensal</SelectItem>
                    </SelectContent>
                </Select>
                </div> */}

                <div className="grid gap-2">
                    <div className='flex items-center gap-2'>
                      <Label htmlFor="rollingValueUsd">Lucro USD</Label>
                      <TooltipProvider>
                          <Tooltip>
                          <TooltipTrigger asChild>
                              <InfoIcon className='w-4 h-4 text-blue-500' />
                          </TooltipTrigger>
                          <TooltipContent>
                              <p>O valor inserido aqui deve levar em consideração o total de contratos que você possui.</p>
                              <br></br>
                              <p>Sabe-se que se o preço do BTC estiver próximo do strike da sua put vendida, o lucro esperado 1 semana antes do vencimento é:</p>
                              <p className='ml-2'>100 USD para 0.1 contratos </p>
                              <p className='ml-2'>10 USD para 0.01 contratos</p>
                              <br></br>
                              <p>Caso você possua mais contratos, efetuar a proporcionalidade de acordo com o desejado. Exemplo caso você busque esses mesmos ganhos com mais contratos:</p>
                              <p>200 USD para 0.2 contratos</p>
                              <p>20 USD para 0.02 contratos</p>
                              <p>400 USD para 0.4 contratos</p>
                              <p>40 USD para 0.04 contratos</p>
                          </TooltipContent>
                          </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Input
                      id="rollingValueUsd"
                      type="number"
                      step="0.01"
                      placeholder="Insira o valor do lucro almejado"
                      value={rollingConfig?.valueUsd}
                      onChange={(e) =>
                          setRollingConfig((prev) => ({ ...prev, valueUsd: parseFloat(e.target.value) }))
                      }
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="minDaysBeforeExpiration">Dias mínimos antes do vencimento</Label>
                    <Input
                    id="minDaysBeforeExpiration"
                    type="number"
                    min="0"
                    placeholder="Insira o número de dias"
                    value={rollingConfig?.minDaysBeforeExpiration}
                    onChange={(e) =>
                        setRollingConfig((prev) => ({
                        ...prev,
                        minDaysBeforeExpiration: parseInt(e.target.value),
                        }))
                    }
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="rollingMode">Rolling para Strike Diferente</Label>
                    <div className='flex items-center gap-2'>
                    <Select
                        value={differentStrikeConfiguration?.date}
                        onValueChange={(value) => {
                        setDifferentStrikeConfiguration({ isActive: true, date: value, strike: '' });
                        }}
                    >
                        <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione uma data" />
                        </SelectTrigger>
                        <SelectContent>
                        {insurancesOptionsByDate.map((obj, index) => (
                            <SelectItem key={index} value={obj.date}>
                            {obj.date}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={differentStrikeConfiguration?.strike}
                        onValueChange={(value) => {
                        setDifferentStrikeConfiguration(prev => prev ? ({ ...prev, strike: value }) : undefined);
                        }}
                        disabled={!differentStrikeConfiguration?.date}
                    >
                        <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione um strike" />
                        </SelectTrigger>
                        <SelectContent>
                        {differentStrikeConfiguration?.date && insurancesOptionsByDate.find(obj => obj.date === differentStrikeConfiguration.date)?.strikes.map((strike, index) => (
                            <SelectItem key={index} value={strike}>
                            {strike}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDifferentStrikeConfiguration({ isActive: false, date: '', strike: '' })}
                    >
                        <Trash2 className="w-5 h-5" />
                    </Button>
                    </div>
                </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-center space-x-2">
                    <Switch
                    id="sendMessage"
                    checked={rollingConfig?.sendMessage}
                    onCheckedChange={(checked) => setRollingConfig((prev) => ({ ...prev, sendMessage: checked }))}
                    disabled
                    />
                    <Label htmlFor="sendMessage">Enviar mensagem</Label>
                </div>

                <div className="flex items-center space-x-2">
                    <Switch
                    id="isPartial"
                    checked={rollingConfig?.isPartial}
                    onCheckedChange={(checked) => setRollingConfig((prev) => ({ ...prev, isPartial: checked }))}
                    disabled
                    />
                    <Label htmlFor="isPartial">Rolling parcial</Label>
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
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <Label className="text-sm font-medium">Modo</Label>
                    <p className="text-sm text-muted-foreground">
                    {getModeDisplay(rollingConfig?.mode || RollingModeEnum.AUTOMATIC)}
                    </p>
                </div>
                <div>
                    <Label className="text-sm font-medium">Frequência</Label>
                    <p className="text-sm text-muted-foreground">
                    {getFrequencyDisplay(rollingConfig?.frequency || RollingFrequencyEnum.WEEKLY)}
                    </p>
                </div>
                <div>
                    <div className='flex items-center gap-2'>
                      <Label className="text-sm font-medium">Valor USD</Label>
                      <TooltipProvider>
                          <Tooltip>
                          <TooltipTrigger asChild>
                              <InfoIcon className='w-4 h-4 text-blue-500' />
                          </TooltipTrigger>
                          <TooltipContent>
                              Caso o valor da ordem seja menor ou igual a 5 usd para cada 0,1 contratos, a OpsBit tentará rolar imediatamente por este valor!
                          </TooltipContent>
                          </Tooltip>
                      </TooltipProvider>
                    </div>
                    <p className="text-sm text-muted-foreground">${rollingConfig?.valueUsd}</p>
                </div>
                <div>
                    <Label className="text-sm font-medium">Dias Mínimos Antes do Vencimento</Label>
                    <p className="text-sm text-muted-foreground">{rollingConfig?.minDaysBeforeExpiration} dias</p>
                </div>
                <div>
                    <Label className="text-sm font-medium">Enviar Mensagem</Label>
                    <p className="text-sm text-muted-foreground">{rollingConfig?.sendMessage ? 'Sim' : 'Não'}</p>
                </div>
                <div>
                    <Label className="text-sm font-medium">Rolling Parcial</Label>
                    <p className="text-sm text-muted-foreground">{rollingConfig?.isPartial ? 'Sim' : 'Não'}</p>
                </div>
                <div>
                    <Label className="text-sm font-medium">Rolling para Strike Diferente</Label>
                    <p className="text-sm text-muted-foreground">{strategy?.differentStrikeConfiguration?.isActive ? `Sim | ${strategy?.differentStrikeConfiguration?.instrumentName}` : 'Não'}</p>
                </div>
                </div>
            </div>
            )}
        </CardContent>
    </Card>
  );
}
