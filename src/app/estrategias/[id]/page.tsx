'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthenticatedWebSocket } from '@/hooks/useAuthenticatedWebSocket';
import { useInstrumentSubscriptions } from '@/hooks/useInstrumentSubscriptions';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { IRollingEstimate, IUserOptionStrategyPopulated, useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { IOptionOrders } from '@/types/OptionOrders';
import { toast } from 'sonner';
import GeneralData from './components/GeneralData';
import UnmountStrategy from './components/UnmountStrategy';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';
import StrategyHeader from './components/Header';
import RollingDialog from './components/RollingDialog';
import RollingEstimate from './components/RollingEstimate';
import RollingConfiguration from './components/RollingConfiguration';
import RollingHistory from './components/RollingHistory';
import Parameters from './components/Parameters';
import Orders from './components/Orders';

export default function Strategy() {
  const params = useParams();
  const router = useRouter();
  const strategyId = params.id as string;

  const { getById, getRollingEstimate } = useUserOptionStrategiesStore();

  const { bitcoin } = useBitcoinStore();

  // WebSocket connection for real-time price updates
  const webSocket = useAuthenticatedWebSocket({
    autoConnect: true,
    autoSubscribeToBtc: true,
  });

  const [strategy, setStrategy] = useState<IUserOptionStrategyPopulated>();
  const [orders, setOrders] = useState<IOptionOrders[]>([]);
  const [source, setSource] = useState<UserIntegrationTypeEnum>();
  const [isLoading, setIsLoading] = useState(true);
  const [rollingEstimate, setRollingEstimate] = useState<IRollingEstimate | null>(null);
  const [isLoadingEstimate, setIsLoadingEstimate] = useState(false);
  const [showRollConfirmModal, setShowRollConfirmModal] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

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

  // Subscribe to real-time price updates for the strategy's instruments
  const { instrumentPrices } = useInstrumentSubscriptions({
    webSocket: webSocket.webSocket,
    instrumentNames,
    autoSubscribe: true,
  });

  // Load rolling estimate
  const loadRollingEstimate = useCallback(async () => {
    if (!strategy || strategy.status !== 'ACTIVE') return;

    setIsLoadingEstimate(true);
    const estimate = await getRollingEstimate(strategyId);
    setRollingEstimate(estimate);
    setIsLoadingEstimate(false);
  }, [strategy, strategyId, getRollingEstimate]);

  // Load strategy data
  useEffect(() => {
    const loadStrategy = async () => {
      setIsLoading(true);
      const data = await getById(strategyId);
      if (data) {
        setStrategy(data.strategy);
        setOrders(data.orders);
        setSource(data.source);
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

  // Load rolling estimate when strategy is loaded
  useEffect(() => {
    if (strategy && strategy.status === 'ACTIVE') {
      loadRollingEstimate();
    }
  }, [strategy, loadRollingEstimate]);

  const handleRefreshOrders = async () => {
    setIsLoadingOrders(true);
    const data = await getById(strategyId);
    if (data) {
      setOrders(data.orders);
      toast.success('Ordens atualizadas com sucesso');
    } else {
      toast.error('Erro ao atualizar ordens');
    }
    setIsLoadingOrders(false);
  };

  const onSuccessRefreshData = async () => {
    const data = await getById(strategyId);

    if (data) {
      setStrategy(data.strategy);
      setOrders(data.orders);
    }
  }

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

  const btcPriceMultiplier = source === UserIntegrationTypeEnum.deribit
    ? (bitcoin?.btcUsd || 0)
    : 1;

  const btcPriceDivisor = source === UserIntegrationTypeEnum.deribit
    ? 1
    : (bitcoin?.btcUsd || 1);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <StrategyHeader
        strategyName={strategy?.optionStrategyTypeId?.name || 'Estratégia'}
        createdAt={strategy?.createdAt}
      />

      <div className="space-y-6">
        <GeneralData
          strategy={strategy}
          instrumentPrices={instrumentPrices}
          btcPriceDivisor={btcPriceDivisor}
          btcPriceMultiplier={btcPriceMultiplier}
          source={source}
        />

        {strategy.status === 'ACTIVE' && (
          <RollingEstimate
            strategy={strategy}
            rollingEstimate={rollingEstimate}
            openRollDialog={() => setShowRollConfirmModal(true)}
            refreshEstimate={() => loadRollingEstimate()}
            source={source}
            btcPriceMultiplier={btcPriceMultiplier}
            isLoading={isLoading}
            isLoadingEstimate={isLoadingEstimate}
          />
        )}

        {strategy.status !== 'INACTIVE' && (
          <RollingConfiguration
            strategyId={strategyId}
            strategy={strategy}
            rollingEstimate={rollingEstimate}
            source={source}
            btcPriceMultiplier={btcPriceMultiplier}
            onSuccess={onSuccessRefreshData}
          />
        )}

        <RollingHistory
          strategy={strategy}
          btcPriceDivisor={btcPriceDivisor}
          btcPriceMultiplier={btcPriceMultiplier}
        />

        <Orders
          isLoadingOrders={isLoadingOrders}
          orders={orders}
          handleRefreshOrders={handleRefreshOrders}
        />

        <Parameters optionStrategyData={strategy.optionStrategyData} />

        <UnmountStrategy strategy={strategy} btcPriceMultiplier={btcPriceMultiplier} />
      </div>

      <RollingDialog
        strategyId={strategyId}
        rollingEstimate={rollingEstimate}
        isOpen={showRollConfirmModal}
        toggle={(isOpen: boolean) => setShowRollConfirmModal(isOpen)}
        onSuccess={onSuccessRefreshData}
        source={source}
        btcPriceMultiplier={btcPriceMultiplier}
      />
    </div>
  );
}
