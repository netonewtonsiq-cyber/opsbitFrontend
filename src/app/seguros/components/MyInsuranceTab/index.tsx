'use client';

import * as React from 'react';

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserInsurancesStore } from '@/store/userInsurances.store';
import { IUserInsurances } from '@/types/UserInsurances';
import InsurancesHistory from './components/InsurancesHistory';
import InsuranceCard from './components/InsuranceCard';
import DialogSellConfirmation from './components/DialogSellConfirmation';
import DialogSell from './components/DialogSell';

interface ICustomUserInsurances extends IUserInsurances {
  currentInsuranceData?: Record<string, unknown>;
}

export default function MyInsuranceTab() {
  const { userInsurances, isLoading, get, sell } = useUserInsurancesStore();
  const [openSellId, setOpenSellId] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [isSellSuccessOpen, setIsSellSuccessOpen] = React.useState<boolean>(false);
  const { bitcoin, get: getBitcoin } = useBitcoinStore();

  React.useEffect(() => {
    get();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!bitcoin) {
      getBitcoin();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bitcoin]);

  return (
    <div className="space-y-4">
      <hr className="mb-6 mt-8" />
      <div className="mb-4">
        <h2 className="text-md font-bold">Meus Seguros</h2>
        <p className="text-sm text-muted-foreground">Acompanhe os seguros comprados.</p>
      </div>

      {isLoading && (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={`skeleton-${i}`}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      {(!isLoading && userInsurances.filter(item => item.isActive).length === 0) && (
        <div className="rounded-md border p-6 text-center text-muted-foreground">Nenhum seguro encontrado</div>
      )}
      
      {(!isLoading && userInsurances.filter(item => item.isActive).length > 0) && (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {userInsurances.filter(item => item.isActive).map((u: ICustomUserInsurances, index) => (
            <InsuranceCard
              key={index}
              u={u}
              handleSellInsurance={setOpenSellId}
              selectedInsuranceId={openSellId}
              isSubmitting={isSubmitting}
            />
          ))}
        </div>
      )}

      {(!isLoading && userInsurances.length > 0) && <InsurancesHistory />}

      <DialogSell
        isSubmitting={isSubmitting}
        setIsSubmitting={setIsSubmitting}
        selectedInsuranceId={openSellId}
        handleSelectInsuranceId={setOpenSellId}
        toggle={setIsSellSuccessOpen}
      />

      <DialogSellConfirmation open={isSellSuccessOpen} toggle={setIsSellSuccessOpen} />
    </div>
  );
}
