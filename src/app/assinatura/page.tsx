'use client';

import { useEffect, useMemo, useState } from 'react';

import SubscriptionsAPI from '@/api/Subscriptions';
import InvoicePaymentModal from '@/components/modals/InvoicePaymentModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useCouponsStore } from '@/store/coupons.store';
import { usePlansStore } from '@/store/plans.store';
import { useUserStore } from '@/store/userStore';
import { IPlans } from '@/types/Plans';
import { toast } from 'sonner';

function formatPrice(value: number | undefined): string {
  if (value === undefined || value === null) return '--';
  return `${new Intl.NumberFormat('en-US').format(value)} sats`;
}

function sortPlans(plans: IPlans[]): IPlans[] {
  return [...plans].sort((a, b) => {
    const ao = a.uiOptions?.order ?? Number.MAX_SAFE_INTEGER;
    const bo = b.uiOptions?.order ?? Number.MAX_SAFE_INTEGER;
    return ao - bo;
  });
}

export default function AssinaturaPage() {
  const { plans, isLoading, get } = usePlansStore();
  const [coupon, setCoupon] = useState<string>('');
  const { check, status, couponCode, isLoading: couponIsLoading } = useCouponsStore();
  const [selectedPlan, setSelectedPlan] = useState<IPlans | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState(null);

  useEffect(() => {
    get();
  }, [get]);

  const orderedPlans = useMemo(() => sortPlans(plans), [plans]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Assinatura</h1>
        <p className="text-muted-foreground mt-1">Escolha o plano ideal para você</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <CardTitle className="h-6 w-1/2 rounded bg-muted" />
                <CardDescription className="mt-2 h-4 w-2/3 rounded bg-muted" />
                <CardAction>
                  <div className="h-5 w-16 rounded bg-muted" />
                </CardAction>
              </CardHeader>
              <CardContent>
                <div className="my-4 h-10 w-32 rounded bg-muted" />
                <div className="mt-2 h-4 w-24 rounded bg-muted" />
              </CardContent>
              <CardFooter>
                <div className="h-9 w-28 rounded bg-muted" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : orderedPlans.length === 0 ? (
        <div className="text-muted-foreground">Nenhum plano disponível no momento.</div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orderedPlans.map((plan) => {
            const priceBlock = plan.price?.sats;
            const isPopular = Boolean(plan.uiOptions?.isPopular);

            return (
              <Card key={plan._id || plan.name} className={isPopular ? 'border-primary' : ''}>
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name || 'Plano'}</CardTitle>
                  {plan.description ? <CardDescription>{plan.description}</CardDescription> : null}
                  {isPopular ? (
                    <CardAction>
                      <Badge>Popular</Badge>
                    </CardAction>
                  ) : null}
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    {priceBlock?.oldPrice ? (
                      <span className="text-muted-foreground line-through">{formatPrice(priceBlock.oldPrice)}</span>
                    ) : null}
                    <span className="text-3xl font-semibold">{formatPrice(priceBlock?.price)}</span>
                    <span className="text-muted-foreground">/ mês</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setSelectedPlan(plan);
                      setIsConfirmOpen(true);
                    }}
                  >
                    Escolher plano
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <div className="mt-8 w-full">
        <div className="text-xs font-semibold mb-2">Cupom de desconto</div>
        <div className="flex items-center gap-2">
          <Input
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            placeholder="Cupom"
            className="w-40 sm:w-56"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const code = coupon.trim();
              if (code) {
                await check(code);
              }
            }}
            disabled={!coupon.trim() || couponIsLoading}
          >
            Aplicar
          </Button>
          {couponCode && status ? <Badge variant="secondary">Cupom &quot;{couponCode}&quot; aplicado</Badge> : null}
        </div>
      </div>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar assinatura</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <div className="text-sm">
              Plano: <span className="font-medium">{selectedPlan?.name || '--'}</span>
            </div>
            {couponCode && status ? (
              <div className="text-sm">
                Cupom aplicado: <span className="font-medium">{couponCode}</span>
              </div>
            ) : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)} disabled={isCreating}>
              Cancelar
            </Button>
            <Button
              onClick={async () => {
                if (!selectedPlan || !selectedPlan._id) {
                  toast.error('Plano inválido');
                  return;
                }
                setIsCreating(true);
                try {
                  const response = await SubscriptionsAPI.create({
                    planId: selectedPlan._id,
                    // only send couponId when truly applied
                    ...(useCouponsStore.getState().appliedCouponId
                      ? { couponId: useCouponsStore.getState().appliedCouponId as string }
                      : {}),
                  });

                  // Check if response contains invoice data
                  if (response.data?.status === 'INVOICE_CREATED' && response.data?.invoice) {
                    setCurrentInvoice(response.data.invoice);
                    setIsInvoiceModalOpen(true);
                    setIsConfirmOpen(false);
                    toast.success('Invoice criada com sucesso! Complete o pagamento em até 2 horas.');
                  } else if (response.data?.status === 'TRIAL_SUBSCRIPTION_CREATED') {
                    await useUserStore.getState().getMe();
                    toast.success('Período de teste ativado com sucesso!');
                    setIsConfirmOpen(false);
                  } else {
                    await useUserStore.getState().getMe();
                    toast.success('Assinatura criada com sucesso');
                    setIsConfirmOpen(false);
                  }
                } catch (error) {
                  const message =
                    typeof error === 'object' &&
                    error !== null &&
                    'data' in error &&
                    (error as { data?: { message?: string } }).data?.message
                      ? (error as { data?: { message?: string } }).data!.message!
                      : 'Erro ao criar assinatura';
                  toast.error(message);
                } finally {
                  setIsCreating(false);
                }
              }}
              disabled={isCreating}
            >
              {isCreating ? 'Processando...' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invoice Payment Modal */}
      <InvoicePaymentModal
        isOpen={isInvoiceModalOpen}
        onClose={() => {
          setIsInvoiceModalOpen(false);
          setCurrentInvoice(null);
        }}
        invoice={currentInvoice}
        onPaymentSuccess={async () => {
          await useUserStore.getState().getMe();
          toast.success('Assinatura ativada com sucesso!');
        }}
      />
    </div>
  );
}
