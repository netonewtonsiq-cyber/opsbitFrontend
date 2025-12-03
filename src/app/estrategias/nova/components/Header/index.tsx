'use client';

import React from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export default function Header() {
  return (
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
  );
}
