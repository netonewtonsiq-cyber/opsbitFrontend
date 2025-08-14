'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import * as React from 'react';
import MyInsuranceTab from './components/MyInsuranceTab';
import SeguroTab from './components/SeguroTab';

export default function SeguroPage() {
  const [tab, setTab] = React.useState('market');
  return (
    <div className="flex flex-col gap-4 p-6">
      <div>
        <Tabs value={tab} onValueChange={setTab}>
          <div className="flex flex-row justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-bold">Seguros</h1>
              <p className="text-sm text-muted-foreground">Gerencie seus seguros e proteções.</p>
            </div>
            <TabsList className="justify-start">
              <TabsTrigger value="market">Mercado</TabsTrigger>
              <TabsTrigger value="my">Meus Seguros</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="market">
            <SeguroTab />
          </TabsContent>
          <TabsContent value="my">
            <MyInsuranceTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
