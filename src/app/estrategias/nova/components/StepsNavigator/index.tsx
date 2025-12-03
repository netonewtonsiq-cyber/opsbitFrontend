'use client';

import { cn } from '@/lib/utils';
import { CheckCircle2 } from 'lucide-react';
import React from 'react';

interface IProps {
    currentStep: number;
    steps: Array<{ id: number; title: string; description: string; }>;
}

export default function StepsNavigator({ currentStep, steps }: IProps) {
  return (
    <nav aria-label="Progresso" className="mb-6">
        <ol className="flex items-center gap-3">
          {steps.map((step, index) => {
            const isActive = currentStep === step.id;
            const isDone = currentStep > step.id;
            const isLast = index === steps.length - 1;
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
  );
}
