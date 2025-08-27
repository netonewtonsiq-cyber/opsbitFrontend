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
import { cn } from '@/lib/utils';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { useUserOptionStrategiesStore } from '@/store/userOptionStrategies.store';
import { useUserStore } from '@/store/userStore';
import { IUserOptionStrategiesTravaHorizontalData } from '@/types/UserOptionStrategies';
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { toast } from 'sonner';
import Step1StrategySelection from './components/Step1StrategySelection';
import Step2Parameters from './components/Step2Parameters';
import Step3Rolling from './components/Step3Rolling';
import Step4Options from './components/Step4Options';
import Step5Summary from './components/Step5Summary';
import { StrategyFormState } from './types';

const STEPS = [
  { id: 1, title: 'Estratégia', description: 'Selecione um tipo de estratégia' },
  { id: 2, title: 'Parâmetros', description: 'Defina os parâmetros principais' },
  { id: 3, title: 'Rolling', description: 'Configure o rolling' },
  { id: 4, title: 'Opções', description: 'Selecione as melhores opções' },
  { id: 5, title: 'Resumo', description: 'Revise e confirme' },
];

export default function NovaEstrategiaPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [isCreatingStrategy, setIsCreatingStrategy] = React.useState<boolean>(false);
  const [form, setForm] = React.useState<StrategyFormState>({
    selectedType: null,
    maxExpiration: '',
    contractQuantity: '',
    maxStructuralRiskUsd: '',
    optionType: 'CALL',
    maxStrikeSoldPut: '',
    minWeeksBetweenExpirations: '',
    rolling: {
      mode: 'MANUAL',
      sendMessage: false,
      isPartial: false,
    },
    selectedOptions: {
      shortOptionId: null,
      longOptionId: null,
      selectedIntegrationId: null,
    },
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
      const strategyOptionData: IUserOptionStrategiesTravaHorizontalData = {
        maxExpiration: form.maxExpiration.toString(),
        contractQuantity: Number(form.contractQuantity),
        maxStructuralRiskUsd: Number(form.maxStructuralRiskUsd),
        optionType: form.optionType,
        maxStrikeSoldPut: Number(form.maxStrikeSoldPut),
        minWeeksBetweenExpirations: Number(form.minWeeksBetweenExpirations),
        rolling: {
          mode: form.rolling.mode,
          frequency: form.rolling.frequency || 'WEEKLY',
          valueUsd: form.rolling.valueUsd || 0,
          sendMessage: form.rolling.sendMessage,
          minDaysBeforeExpiration: form.rolling.minDaysBeforeExpiration || 0,
          isPartial: form.rolling.isPartial,
          isManual: form.rolling.mode === 'MANUAL',
        },
      };

      const success = await createTravaHorizontal(user._id, form?.selectedType?._id, strategyOptionData);

      if (success) {
        toast.success('Estratégia criada com sucesso!');
        router.push('/estrategias');
      }
    } catch (error) {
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
        <p className="text-muted-foreground mt-1 text-sm">Configure uma estratégia em 3 passos.</p>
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
                    <div className="text-muted-foreground/80 truncate text-[8px]">{step.description}</div>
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
          <Step1StrategySelection
            isLoading={isLoading && optionStrategiesTypes.length === 0}
            types={optionStrategiesTypes}
            selectedId={form.selectedType?._id || null}
            onSelect={(value) => setForm((f) => ({ ...f, selectedType: value }))}
          />
        )}

        {currentStep === 2 && (
          <Step2Parameters values={form} onChange={(partial) => setForm((f) => ({ ...f, ...partial }))} />
        )}

        {currentStep === 3 && (
          <Step3Rolling values={form} onChange={(partial) => setForm((f) => ({ ...f, ...partial }))} />
        )}

        {currentStep === 4 && (
          <Step4Options values={form} onChange={(partial) => setForm((f) => ({ ...f, ...partial }))} />
        )}

        {currentStep === 5 && <Step5Summary values={form} />}
      </section>

      <footer className="mt-8 flex items-center justify-between">
        <Button variant="outline" onClick={goPrev} disabled={currentStep === 1}>
          <ChevronLeft /> Voltar
        </Button>
        {currentStep < 5 ? (
          <Button onClick={goNext} disabled={currentStep === 1 && !canContinueFromStep1}>
            Continuar <ChevronRight />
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
    </div>
  );
}
