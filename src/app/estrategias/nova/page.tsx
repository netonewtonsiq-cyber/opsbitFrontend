'use client';

import { Button } from '@/components/ui/button';
import { parseBrazilianCurrencyToNumber } from '@/lib/formatters/currency';
import { event, trackError } from '@/lib/google-analytics';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { useUserStore } from '@/store/userStore';
import { RollingFrequencyEnum, RollingModeEnum } from '@/types/UserOptionStrategies';
import { IUserOptionStrategiesTravaHorizontalData } from '@/types/UserOptionStrategies/strategies/TravaHorizontal';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { toast } from 'sonner';
import StepOptions from './components/StepOptions';
import StepParameters from './components/StepParameters';
import StepStrategySelection from './components/StepStrategySelection';
import StepSummary from './components/StepSummary';
import { StrategyFormState } from './types';
import Header from './components/Header';
import StepsNavigator from './components/StepsNavigator';
import StepIntegrationSelection from './components/StepIntegrationSelection';

const STEPS = [
  { id: 1, title: 'Integração', description: 'Selecione uma integração' },
  { id: 2, title: 'Estratégia', description: 'Selecione um tipo de estratégia' },
  { id: 3, title: 'Parâmetros', description: 'Defina os parâmetros e rolling' },
  { id: 4, title: 'Opções', description: 'Selecione as melhores opções' },
  { id: 5, title: 'Resumo', description: 'Revise e confirme' },
];

export default function NovaEstrategiaPage() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [isCreatingStrategy, setIsCreatingStrategy] = React.useState<boolean>(false);
  const { bitcoin } = useBitcoinStore();

  const [form, setForm] = React.useState<StrategyFormState>({
    selectedType: null,
    maxExpiration: '7',
    contractQuantity: '0.1',
    maxStructuralRiskUsd: '2500',
    optionType: 'PUT',
    onlyCurrentStrike: false,
    // maxStrikeSoldPut: (Math.round(((bitcoin?.btcUsd ?? 0) + 2000) / 1000) * 1000).toString(),
    maxStrikeSoldPut: (Math.round(((bitcoin?.btcUsd ?? 0) + 0) / 1000) * 1000).toString(),
    minWeeksBetweenExpirations: '15',
    rolling: {
      mode: 'MANUAL',
      sendMessage: false,
      isPartial: false,
    },
    selectedPair: {},
    selectedIntegrationId: null,
    selectedIntegrationType: null,
  });

  const { get, optionStrategiesTypes, isLoading } = useOptionStrategiesTypesStore();
  const { createTravaHorizontal } = useUserOptionStrategiesStore();
  const { user } = useUserStore();

  React.useEffect(() => {
    if (optionStrategiesTypes.length === 0) {
      get();
    }
  }, [optionStrategiesTypes.length, get]);

  const goNextStep = () => {
    if (currentStep === 1) {
      setForm((f) => ({
        ...f,
        // maxStrikeSoldPut: (Math.round(((bitcoin?.btcUsd ?? 0) + 2000) / 1000) * 1000).toString(),
        maxStrikeSoldPut: (Math.round(((bitcoin?.btcUsd ?? 0) + 0) / 1000) * 1000).toString(),
      }));
    }
    setCurrentStep((s) => Math.min(s + 1, STEPS.length));
  }

  const goPrevStep = () => {
    if (currentStep === 1) {
      router.push('/estrategias');
    } else {
      setCurrentStep((s) => Math.max(s - 1, 1));
    }
  }

  const canContinueFromStep1 = form?.selectedType?._id !== null;

  const handleCreateStrategy = async () => {
    if (!user?._id || !form?.selectedType?._id) {
      toast.error('Dados de usuário ou tipo de estratégia não encontrados');
      return;
    }

    setIsCreatingStrategy(true);

    try {
      // Transform form data to match the API structure
      const strategyData = {
        userIntegrationId: form?.selectedIntegrationId || undefined,
        selectedPair: form.selectedPair,
        maxExpiration: Number(form.maxExpiration),
        contractQuantity: Number(form.contractQuantity),
        maxStructuralRiskUsd: Number(parseBrazilianCurrencyToNumber(form.maxStructuralRiskUsd)),
        optionType: form.optionType,
        onlyCurrentStrike: form.onlyCurrentStrike,
        maxStrikeSoldPut: Number(parseBrazilianCurrencyToNumber(form.maxStrikeSoldPut)),
        minWeeksBetweenExpirations: Number(form.minWeeksBetweenExpirations),

        rolling: {
          mode: form.rolling.mode as RollingModeEnum,
          frequency: (form.rolling.frequency || 'WEEKLY') as RollingFrequencyEnum,
          valueUsd: form.rolling.valueUsd || 0,
          sendMessage: form.rolling.sendMessage,
          minDaysBeforeExpiration: form.rolling.minDaysBeforeExpiration || 0,
          isPartial: form.rolling.isPartial,
        },
      };

      const success = await createTravaHorizontal({
        userIntegrationId: form?.selectedIntegrationId || '',
        optionStrategyTypeId: form?.selectedType?._id || '',
        strategyData: strategyData as IUserOptionStrategiesTravaHorizontalData,
      });

      if (success) {
        // Track successful strategy creation
        event({
          action: 'create',
          category: 'Strategy',
          label: `Strategy Created - ${form?.selectedType?.name || 'Unknown'}`,
        });

        toast.success('Estratégia criada com sucesso!');
        router.push('/estrategias');
      }
    } catch (error) {
      // Track strategy creation error
      trackError('Strategy creation failed', 'NovaEstrategiaPage');

      console.error('Error creating strategy:', error);
      toast.error('Erro ao criar estratégia. Tente novamente.');
    } finally {
      setIsCreatingStrategy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <Header />

      <StepsNavigator currentStep={currentStep} steps={STEPS} />

      <section>
        {currentStep === 1 && (
          <StepIntegrationSelection
            values={form}
            onChange={(partial) => setForm((f) => ({ ...f, ...partial }))}
            goNext={goNextStep}
          />
        )}

        {currentStep === 2 && (
          <StepStrategySelection
            isLoading={isLoading && optionStrategiesTypes.length === 0}
            types={optionStrategiesTypes}
            selectedId={form.selectedType?._id || null}
            onSelect={(value) => setForm((f) => ({ ...f, selectedType: value }))}
            goNext={goNextStep}
            goPrev={goPrevStep}
          />
        )}

        {currentStep === 3 && (
          <StepParameters
            values={form}
            onChange={(partial) => setForm((f) => ({ ...f, ...partial }))}
            goNext={goNextStep}
            goPrev={goPrevStep}
          />
        )}

        {currentStep === 4 && (
          <StepOptions
            values={form}
            onChange={(partial) => setForm((f) => ({ ...f, ...partial }))}
            goNext={goNextStep}
            goPrev={goPrevStep}
          />
        )}

        {currentStep === 5 && <StepSummary values={form} />}
      </section>

      {currentStep >= 5 && (
        <footer
          className="fixed bottom-0 right-0 bg-background/95 backdrop-blur-sm border-t p-4 flex items-center justify-between z-[100]"
          style={{ left: 'var(--sidebar-width, 280px)' }}
        >
          <Button variant="outline" onClick={goPrevStep} disabled={currentStep === 1}>
            <ChevronLeft /> Voltar
          </Button>
          {currentStep < 4 ? (
            <Button onClick={goNextStep} disabled={currentStep === 1 && !canContinueFromStep1}>
              Continuar
              <ChevronRight />
            </Button>
          ) : (
            <Button type="button" onClick={handleCreateStrategy} disabled={isCreatingStrategy}>
              {isCreatingStrategy ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando estratégia...
                </>
              ) : (
                'Criar estratégia'
              )}
            </Button>
          )}
        </footer>
      )}
    </div>
  );
}
