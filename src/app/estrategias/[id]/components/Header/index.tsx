'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface IProps {
  strategyName: string;
  createdAt?: Date;
}

export default function StrategyHeader({ strategyName, createdAt }: IProps) {
  return (
    <header className="mb-6 flex items-center gap-4">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/estrategias">
          <ArrowLeft />
        </Link>
      </Button>
      <div>
        <h1 className="text-2xl font-semibold leading-none tracking-tight">
          {strategyName}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Criada em {createdAt ? new Date(createdAt).toLocaleDateString('pt-BR') : '—'}
        </p>
      </div>
    </header>
  );
}
