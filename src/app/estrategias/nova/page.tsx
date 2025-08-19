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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useOptionStrategiesTypesStore } from '@/store/optionStrategiesTypes.store';
import { IOptionStrategiesTypes } from '@/types/OptionStrategiesTypes';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import StrategyCard from './components/StrategyCard';

interface StrategyFormState {
  selectedTypeId: string | null;
  positionSize: string;
  strikePrice: string;
  expiryDate: string;
}

const STEPS = [
  { id: 1, title: 'Estratégia', description: 'Selecione um tipo de estratégia' },
  { id: 2, title: 'Parâmetros', description: 'Defina os parâmetros' },
  { id: 3, title: 'Resumo', description: 'Revise e confirme' },
];

export default function NovaEstrategiaPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [form, setForm] = React.useState<StrategyFormState>({
    selectedTypeId: null,
    positionSize: '',
    strikePrice: '',
    expiryDate: '',
  });
  const { get, optionStrategiesTypes, isLoading } = useOptionStrategiesTypesStore();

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

  const canContinueFromStep1 = form.selectedTypeId !== null;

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
          <Step1StrategySelection
            isLoading={isLoading && optionStrategiesTypes.length === 0}
            types={optionStrategiesTypes}
            selectedId={form.selectedTypeId}
            onSelect={(id) => setForm((f) => ({ ...f, selectedTypeId: id }))}
          />
        )}

        {currentStep === 2 && (
          <Step2Parameters values={form} onChange={(partial) => setForm((f) => ({ ...f, ...partial }))} />
        )}

        {currentStep === 3 && <Step3Summary values={form} types={optionStrategiesTypes} />}
      </section>

      <footer className="mt-8 flex items-center justify-between">
        <Button variant="outline" onClick={goPrev} disabled={currentStep === 1}>
          <ChevronLeft /> Voltar
        </Button>
        {currentStep < 3 ? (
          <Button onClick={goNext} disabled={currentStep === 1 && !canContinueFromStep1}>
            Continuar <ChevronRight />
          </Button>
        ) : (
          <Button type="button" onClick={() => alert('Estratégia criada!')}>
            Criar estratégia
          </Button>
        )}
      </footer>
    </div>
  );
}

function Step1StrategySelection({
  isLoading,
  types,
  selectedId,
  onSelect,
}: {
  isLoading: boolean;
  types: IOptionStrategiesTypes[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-4">
      <p className="text-muted-foreground text-sm">Escolha o tipo de estratégia:</p>

      {isLoading ? (
        <div className="text-sm text-muted-foreground py-6">Carregando tipos de estratégias...</div>
      ) : types.length === 0 ? (
        <div className="text-sm text-muted-foreground py-6">Nenhum tipo de estratégia disponível.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {types.map((t) => (
            <StrategyCard
              key={t._id || t.slug || t.name}
              title={t.name}
              iconUrl={t.icon}
              shortDescription={t.shortDescription || '—'}
              longDescription={t.longDescription || t.shortDescription || '—'}
              isLaunchingSoon={!!t.isLaunchingSoon}
              selected={selectedId === t._id}
              onClick={() => {
                if (!t.isLaunchingSoon && t._id) onSelect(t._id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Step2Parameters({
  values,
  onChange,
}: {
  values: StrategyFormState;
  onChange: (partial: Partial<StrategyFormState>) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Parâmetros da estratégia</CardTitle>
        <CardDescription>Defina os campos abaixo para personalizar sua estratégia.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="positionSize">Tamanho da posição (BTC)</Label>
            <Input
              id="positionSize"
              inputMode="decimal"
              placeholder="0.01"
              value={values.positionSize}
              onChange={(e) => onChange({ positionSize: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="strikePrice">Preço de exercício (strike)</Label>
            <Input
              id="strikePrice"
              inputMode="decimal"
              placeholder="95000"
              value={values.strikePrice}
              onChange={(e) => onChange({ strikePrice: e.target.value })}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="expiryDate">Data de expiração</Label>
            <Input
              id="expiryDate"
              type="date"
              value={values.expiryDate}
              onChange={(e) => onChange({ expiryDate: e.target.value })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Step3Summary({ values, types }: { values: StrategyFormState; types: IOptionStrategiesTypes[] }) {
  const selectedType = types.find((t) => t._id === values.selectedTypeId);
  const strategyLabel = selectedType?.name || '—';
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumo</CardTitle>
        <CardDescription>Revise os detalhes antes de criar.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-xs">Estratégia</dt>
            <dd className="font-medium">{strategyLabel}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Tamanho da posição</dt>
            <dd className="font-medium">{values.positionSize || '—'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Preço de exercício</dt>
            <dd className="font-medium">{values.strikePrice || '—'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Data de expiração</dt>
            <dd className="font-medium">{values.expiryDate || '—'}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
