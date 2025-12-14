'use client';

import { CircleX, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import DropdownMultiSelect from '../../components/inputs/DropdownMultiSelect';

import { StrategyCard, StrategyWithDetails } from '@/components/cards/strategy-card';
import { Button } from '@/components/ui/button';
import { event } from '@/lib/google-analytics';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import * as React from 'react';
import { integrationTypeOptions } from '@/constants/integrationTypes';
import { UserIntegrationTypeEnum } from '@/types/UserIntegrations';

export default function EstrategiasPage() {
  const router = useRouter();
  const { get: getUserStrategies, userOptionStrategies, isLoading: isLoadingUser, filter, setFilter } = useUserOptionStrategiesStore();
  const { get: getTypes, optionStrategiesTypes, isLoading: isLoadingTypes } = useOptionStrategiesTypesStore();

  const selectedIntegrationTypes = filter.userIntegrationIds as UserIntegrationTypeEnum[];

  React.useEffect(() => {
    getUserStrategies({ integrationTypes: selectedIntegrationTypes });
  }, [getUserStrategies, selectedIntegrationTypes]);

  React.useEffect(() => {
    if (optionStrategiesTypes.length === 0) {
      getTypes();
    }
  }, [optionStrategiesTypes.length, getTypes]);

  const enrichedStrategies = React.useMemo(() => {
    return (userOptionStrategies || []).map((strategy) => {
      const type = optionStrategiesTypes.find((t) => t._id === strategy.optionStrategyTypeId);
      return {
        ...strategy,
        optionStrategyType: type,
        // The userIntegration should already be populated from the API response
        // but if not, we can handle it here
      };
    });
  }, [userOptionStrategies, optionStrategiesTypes]);

  const isLoading = isLoadingUser || (optionStrategiesTypes.length === 0 && isLoadingTypes);
  const hasItems = enrichedStrategies.length > 0;

  const handleNewStrategyClick = () => {
    event({
      action: 'click',
      category: 'Strategy',
      label: 'Open New Strategy Page',
    });
  };

  const handleStrategyClick = (strategyId: string) => {
    event({
      action: 'click',
      category: 'Strategy',
      label: 'View Strategy Details',
    });
    router.push(`/estrategias/${strategyId}`);
  };

  const filteredOptions = integrationTypeOptions.filter(obj => obj.enabled)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-3 flex flex-col md:flex-row items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Estratégias</h1>
          <p className="text-muted-foreground mt-1 text-sm">Gerencie e acompanhe suas estratégias.</p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild onClick={handleNewStrategyClick}>
            <Link href="/estrategias/nova">
              <Plus /> Nova Estratégia
            </Link>
          </Button>
        </div>
      </header>

      <div className='mb-6 flex items-center gap-4'>
        <DropdownMultiSelect
          options={filteredOptions.map(obj => ({ label: obj.label, value: obj.value }))}
          value={selectedIntegrationTypes}
          onChange={(values) => setFilter({ ...filter, userIntegrationIds: values as unknown as UserIntegrationTypeEnum[] })}
        />
        <div className='flex justify-start items-center gap-2'>
          {selectedIntegrationTypes.map((item, index) => (
            <div key={index} className='bg-gray-300 rounded-full px-4 py-2 text-sm text-gray-800 flex items-center justify-center'>
              <div>
                <CircleX className='size-4 mr-2 cursor-pointer' onClick={() => {
                  const newValues = selectedIntegrationTypes.filter(v => v !== item);
                  setFilter({ ...filter, userIntegrationIds: newValues as unknown as UserIntegrationTypeEnum[] });
                }} />
              </div>
              <div>{item}</div>
            </div>
          ))}
        </div>
      </div>

      {isLoading && <div className="py-8 text-sm text-muted-foreground">Carregando estratégias...</div>}
      {(!isLoading && hasItems) && (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {enrichedStrategies.map((strategy) => (
            <StrategyCard
              key={strategy._id || `${strategy.optionStrategyTypeId}`}
              strategy={strategy as StrategyWithDetails}
              onClick={() => handleStrategyClick(strategy._id || '')}
            />
          ))}
        </div>
      )}
      {(!isLoading && !hasItems) &&(
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <p className="text-sm text-muted-foreground">Você ainda não possui estratégias cadastradas.</p>
          <Button asChild onClick={handleNewStrategyClick}>
            <Link href="/estrategias/nova">
              <Plus /> Criar primeira estratégia
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
