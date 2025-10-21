'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { parseBrazilianCurrencyToNumber } from '@/lib/formatters/currency';
import { event, trackError } from '@/lib/google-analytics';
import { cn } from '@/lib/utils';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { useUserStore } from '@/store/userStore';
import { RollingFrequencyEnum, RollingModeEnum } from '@/types/UserOptionStrategies';
import { IUserOptionStrategiesTravaHorizontalData } from '@/types/UserOptionStrategies/strategies/TravaHorizontal';
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { toast } from 'sonner';
import StepOptions from './components/StepOptions';
import StepParameters from './components/StepParameters';
import StepStrategySelection from './components/StepStrategySelection';
import StepSummary from './components/StepSummary';
import { StrategyFormState } from './types';

const STEPS = [
  { id: 1, title: 'Estratégia', description: 'Selecione um tipo de estratégia' },
  { id: 2, title: 'Parâmetros', description: 'Defina os parâmetros e rolling' },
  { id: 3, title: 'Opções', description: 'Selecione as melhores opções' },
  { id: 4, title: 'Resumo', description: 'Revise e confirme' },
];

export default function NovaEstrategiaPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [isCreatingStrategy, setIsCreatingStrategy] = React.useState<boolean>(false);
  const { bitcoin } = useBitcoinStore();
  const [form, setForm] = React.useState<StrategyFormState>({
    selectedType: null,
    maxExpiration: '6',
    contractQuantity: '0.1',
    maxStructuralRiskUsd: '2500',
    optionType: 'PUT',
    onlyCurrentStrike: false,
    maxStrikeSoldPut: (Math.round(((bitcoin?.btcUsd ?? 0) + 2000) / 1000) * 1000).toString(),
    minWeeksBetweenExpirations: '15',
    rolling: {
      mode: 'MANUAL',
      sendMessage: false,
      isPartial: false,
    },
    selectedPair: {},
    selectedIntegrationId: null,
  });
  const { get, optionStrategiesTypes, isLoading } = useOptionStrategiesTypesStore();
  const { createTravaHorizontal } = useUserOptionStrategiesStore();
  const { user } = useUserStore();

  React.useEffect(() => {
    if (optionStrategiesTypes.length === 0) {
      get();
    }
  }, [optionStrategiesTypes.length, get]);

  function goNext() {
    if (currentStep === 1) {
      setForm((f) => ({
        ...f,
        maxStrikeSoldPut: (Math.round(((bitcoin?.btcUsd ?? 0) + 2000) / 1000) * 1000).toString(),
      }));
    }
    setCurrentStep((s) => Math.min(s + 1, STEPS.length));
  }

  function goPrev() {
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
      <header className="mb-8 sm:mb-10">
        <Breadcrumb className="mb-3">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/home">Início</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/estrategias">Estratégias</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Nova estratégia</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-2xl leading-none font-semibold tracking-tight">Nova estratégia</h1>
        <p className="text-muted-foreground mt-1 text-sm">Configure uma estratégia em 4 passos.</p>
      </header>

      <nav aria-label="Progresso" className="mb-6">
        <ol className="flex items-center gap-3">
          {STEPS.map((step, index) => {
            const isActive = currentStep === step.id;
            const isDone = currentStep > step.id;
            const isLast = index === STEPS.length - 1;
            const connectorClass = cn(
              'hidden h-[2px] flex-1 rounded-full sm:block',
              currentStep > step.id ? 'bg-green-500' : currentStep === step.id ? 'bg-primary/40' : 'bg-border',
            );
            return (
              <React.Fragment key={step.id}>
                <li className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex size-8 items-center justify-center rounded-full border text-sm',
                      isDone && 'border-green-500 bg-green-500 text-white',
                      isActive && !isDone && 'border-primary text-primary',
                      !isActive && !isDone && 'text-muted-foreground',
                    )}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    {isDone ? <CheckCircle2 className="size-5" /> : step.id}
                  </div>
                  <div className="hidden min-w-0 flex-1 sm:block">
                    <div className={cn('text-sm font-medium', isActive ? 'text-foreground' : 'text-muted-foreground')}>
                      {step.title}
                    </div>
                    <div className="text-muted-foreground/80 truncate text-xs">{step.description}</div>
                  </div>
                </li>
                {!isLast && <li aria-hidden className={connectorClass} />}
              </React.Fragment>
            );
          })}
        </ol>
      </nav>

      <section>
        {currentStep === 1 && (
          <StepStrategySelection
            isLoading={isLoading && optionStrategiesTypes.length === 0}
            types={optionStrategiesTypes}
            selectedId={form.selectedType?._id || null}
            onSelect={(value) => setForm((f) => ({ ...f, selectedType: value }))}
            goNext={goNext}
          />
        )}

        {currentStep === 2 && (
          <StepParameters
            values={form}
            onChange={(partial) => setForm((f) => ({ ...f, ...partial }))}
            goNext={goNext}
            goPrev={goPrev}
          />
        )}

        {currentStep === 3 && (
          <StepOptions
            values={form}
            onChange={(partial) => setForm((f) => ({ ...f, ...partial }))}
            goNext={goNext}
            goPrev={goPrev}
          />
        )}

        {currentStep === 4 && <StepSummary values={form} />}
      </section>

      {currentStep >= 4 && (
        <footer
          className="fixed bottom-0 right-0 bg-background/95 backdrop-blur-sm border-t p-4 flex items-center justify-between z-[100]"
          style={{ left: 'var(--sidebar-width, 280px)' }}
        >
          <Button variant="outline" onClick={goPrev} disabled={currentStep === 1}>
            <ChevronLeft /> Voltar
          </Button>
          {currentStep < 4 ? (
            <Button onClick={goNext} disabled={currentStep === 1 && !canContinueFromStep1}>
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
