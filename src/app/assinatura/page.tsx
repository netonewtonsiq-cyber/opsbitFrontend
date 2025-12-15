'use client';

import { Clock, InfoIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import SubscriptionsAPI from '@/api/Subscriptions';
import InvoicePaymentModal from '@/components/modals/InvoicePaymentModal';
import TrialWelcomeModal from '@/components/modals/TrialWelcomeModal';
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
import { event, trackConversion, trackError } from '@/lib/google-analytics';
import {
  calculateNextRenewalDate,
  calculateSubscriptionDates,
  formatDateToBrazilian,
  getBillingCycleDescription,
} from '@/lib/utils/trial';
import { useCouponsStore } from '@/store/coupons.store';
import { usePlansStore } from '@/store/plans.store';
import { useUserStore } from '@/store/userStore';
import { IPlans } from '@/types/Plans';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface InvoiceData {
  id: string;
  paymentRequest: string;
  amountSats: number;
  expiresAt: string;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED';
  paidAt?: string;
  createdAt: string;
}

function formatPrice(value: number | undefined): string {
  if (value === undefined || value === null) return '--';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function calculateDiscountedPrice(
  originalPrice: number | undefined,
  discountType: string | null,
  discountValue: number | null,
): number | undefined {

  if (!originalPrice || !discountType || !discountValue) return originalPrice;

  if (discountType === 'PERCENTAGE') {
    return originalPrice * (1 - discountValue / 100);
  } else if (discountType === 'FIXED') {
    return Math.max(0, originalPrice - discountValue);
  }

  return originalPrice;
}

function sortPlans(plans: IPlans[]): IPlans[] {
  return [...plans].sort((a, b) => {
    const ao = a.uiOptions?.order ?? Number.MAX_SAFE_INTEGER;
    const bo = b.uiOptions?.order ?? Number.MAX_SAFE_INTEGER;
    return ao - bo;
  });
}

export default function AssinaturaPage() {
  const router = useRouter();
  const { plans, isLoading, get } = usePlansStore();
  const [coupon, setCoupon] = useState<string>('');
  const {
    check,
    status,
    couponCode,
    trialDays,
    showTrialWelcomeModal,
    closeTrialWelcomeModal,
    isLoading: couponIsLoading,
    discountType,
    discountValue,
    discountDescription,
  } = useCouponsStore();
  const [selectedPlan, setSelectedPlan] = useState<IPlans | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState<InvoiceData | null>(null);
  const [pendingInvoice, setPendingInvoice] = useState<InvoiceData | null>(null);
  const [isCheckingPendingInvoice, setIsCheckingPendingInvoice] = useState(false);

  useEffect(() => {
    get();
  }, [get]);

  // Check for pending invoices on page load
  useEffect(() => {
    const checkPendingInvoice = async () => {
      try {
        setIsCheckingPendingInvoice(true);
        const response = await SubscriptionsAPI.getActivePendingInvoice();
        if (response.data?.invoice) {
          setPendingInvoice(response.data.invoice);
        }
      } catch {
        // No pending invoice found or error - this is expected
        console.log('No pending invoice found');
      } finally {
        setIsCheckingPendingInvoice(false);
      }
    };

    checkPendingInvoice();
  }, []);

  const orderedPlans = useMemo(() => sortPlans(plans), [plans]);

  const couponIsBLINDADO10X = couponCode?.trim().toUpperCase() === 'BLINDADO10X';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Assinatura</h1>
        <p className="text-muted-foreground mt-1">Escolha o plano ideal para você</p>
      </div>

      {/* Pending Invoice Alert */}
      {isCheckingPendingInvoice && (
        <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-yellow-600 border-t-transparent"></div>
            <span className="text-sm text-yellow-800">Verificando pagamentos pendentes...</span>
          </div>
        </div>
      )}

      {(!isCheckingPendingInvoice && pendingInvoice) && (
        <div className="mb-6 rounded-lg border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
              <div>
                <h3 className="font-medium text-orange-900">Pagamento Pendente</h3>
                <p className="text-sm text-orange-700">
                  Você tem uma invoice de {pendingInvoice.amountSats.toLocaleString()} sats aguardando pagamento
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setCurrentInvoice(pendingInvoice);
                setIsInvoiceModalOpen(true);
              }}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Ver Invoice
            </Button>
          </div>
        </div>
      )}

      {isLoading && (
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
      )}

      {(!isLoading && orderedPlans.length === 0) && (
        <div className="text-muted-foreground">Nenhum plano disponível no momento.</div>
      )}

      {(!isLoading && orderedPlans.length > 0) && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orderedPlans.map((plan) => {
            const priceBlock = plan.price?.brl;
            const isPopular = Boolean(plan.uiOptions?.isPopular);

            // Calculate discounted price if coupon is applied
            const originalPrice = priceBlock?.price;

            const discountedPrice = calculateDiscountedPrice(
              originalPrice,
              couponIsBLINDADO10X ? "FIXED" : discountType,
              discountValue
            );

            const hasDiscount = discountedPrice !== originalPrice && originalPrice && discountedPrice;

            return (
              <Card
                key={plan._id || plan.name}
                className={`relative ${isPopular ? 'border-primary shadow-lg ring-2 ring-primary/20' : ''}`}
              >
                {isPopular && (
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1 text-sm font-semibold">
                      Recomendado
                    </Badge>
                  </div>
                )}
                <CardHeader className={isPopular ? 'pt-6' : ''}>
                  <CardTitle className="text-xl">{plan.name || 'Plano'}</CardTitle>
                  {plan.description ? <CardDescription>{plan.description}</CardDescription> : null}
                </CardHeader>
                <CardContent>
                  {hasDiscount ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground line-through text-sm">{formatPrice(originalPrice)}</span>
                        <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                          {discountDescription}
                        </Badge>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-semibold text-green-600">{formatPrice(discountedPrice)}</span>
                        <span className="text-muted-foreground">/ mês</span>
                      </div>
                    </div>
                  ) : priceBlock?.oldPrice && priceBlock.oldPrice > (priceBlock.price || 0) ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground line-through text-sm">
                          {formatPrice(priceBlock.oldPrice)}
                        </span>
                        <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                          Desconto
                        </Badge>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-semibold text-green-600">{formatPrice(priceBlock.price)}</span>
                        <span className="text-muted-foreground">/ mês</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-semibold">{formatPrice(priceBlock?.price)}</span>
                      <span className="text-muted-foreground">/ mês</span>
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => {
                      // Track plan selection
                      event({
                        action: 'click',
                        category: 'Subscription',
                        label: `Plan Selected - ${plan.name}`,
                      });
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
            onChange={(e) => setCoupon(e.target.value?.toLocaleUpperCase())}
            placeholder="Cupom"
            className="w-40 sm:w-56"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const code = coupon.trim();
              if (code) {
                const result = await check(code);
                // Track coupon application
                event({
                  action: result ? 'apply_coupon_success' : 'apply_coupon_error',
                  category: 'Subscription',
                  label: `Coupon Applied - ${code}`,
                });
              }
            }}
            disabled={!coupon.trim() || couponIsLoading}
          >
            Aplicar
          </Button>
          {couponCode && status ? (
            <Badge variant="secondary">
              {status === 'TRIAL_COUPON_APPLIED' && trialDays
                ? `Cupom "${couponCode}" aplicado - ${trialDays} dias de trial ganhos!`
                : `Cupom "${couponCode}" aplicado - ${discountDescription || 'Desconto aplicado'}`}
            </Badge>
          ) : null}
        </div>
      </div>

      <div className='mt-8 flex items-center gap-2'>
        <InfoIcon className='text-blue-500' />
        <div className='font-medium text-lg text-orange-400'>PARA PAGAMENTO POR PIX, ENTRE EM CONTATO PELO NOSSO WHATSAPP</div>
      </div>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar assinatura</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Plan Details */}
            <div className="rounded-lg border bg-card p-4">
              <h3 className="font-semibold text-lg mb-3">Detalhes do Plano</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Nome:</span>
                  <span className="text-sm font-medium">{selectedPlan?.name || '--'}</span>
                </div>
                {selectedPlan?.description && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Descrição:</span>
                    <span className="text-sm font-medium">{selectedPlan.description}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Preço:</span>
                  <div className="flex flex-col items-end">
                    {(() => {
                      const originalPrice = selectedPlan?.price?.brl?.price;

                      const discountedPrice = calculateDiscountedPrice(
                        originalPrice,
                        couponIsBLINDADO10X ? "FIXED" : discountType,
                        discountValue
                      );

                      const hasDiscount = discountedPrice !== originalPrice && originalPrice && discountedPrice;

                      if (hasDiscount) {
                        return (
                          <>
                            <span className="text-sm text-muted-foreground line-through">
                              {formatPrice(originalPrice)}
                            </span>
                            <span className="text-sm font-medium text-green-600">{formatPrice(discountedPrice)}</span>
                            <span className="text-xs text-green-600 font-medium">{discountDescription}</span>
                          </>
                        );
                      } else if (
                        selectedPlan?.price?.brl?.oldPrice &&
                        selectedPlan.price.brl.oldPrice > (selectedPlan.price.brl.price || 0)
                      ) {
                        return (
                          <>
                            <span className="text-sm text-muted-foreground line-through">
                              {formatPrice(selectedPlan.price.brl.oldPrice)}
                            </span>
                            <span className="text-sm font-medium text-green-600">
                              {formatPrice(selectedPlan.price.brl.price || 0)}
                            </span>
                            <span className="text-xs text-green-600 font-medium">Desconto aplicado!</span>
                          </>
                        );
                      } else {
                        return (
                          <span className="text-sm font-medium">
                            {originalPrice ? formatPrice(originalPrice) : '--'}
                          </span>
                        );
                      }
                    })()}
                  </div>
                </div>
                {selectedPlan?.billingCycle && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Ciclo de cobrança:</span>
                    <span className="text-sm font-medium">{getBillingCycleDescription(selectedPlan.billingCycle)}</span>
                  </div>
                )}
                {selectedPlan?.access?.daysOfAccess && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Duração:</span>
                    <span className="text-sm font-medium">{selectedPlan.access.daysOfAccess} dias de acesso</span>
                  </div>
                )}
                {selectedPlan?.access?.trialDays && selectedPlan.access.trialDays > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Trial:</span>
                    <span className="text-sm font-medium text-green-600">
                      {selectedPlan.access.trialDays} dias gratuitos
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Subscription Period */}
            {(() => {
              const subscriptionDates = calculateSubscriptionDates(selectedPlan);
              if (!subscriptionDates) return null;

              return (
                <div className="rounded-lg border bg-blue-50 p-4">
                  <h3 className="font-semibold text-lg mb-3 text-blue-800">Período da Assinatura</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-blue-700">Início:</span>
                      <span className="text-sm font-medium text-blue-800">
                        {formatDateToBrazilian(subscriptionDates.startDate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-blue-700">Término:</span>
                      <span className="text-sm font-medium text-blue-800">
                        {formatDateToBrazilian(subscriptionDates.endDate)}
                      </span>
                    </div>
                    <div className="mt-3 pt-2 border-t border-blue-200">
                      <div className="flex justify-between">
                        <span className="text-sm text-blue-700 font-medium">Total:</span>
                        <span className="text-sm font-bold text-blue-800">
                          {selectedPlan?.access?.daysOfAccess} dias de acesso
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Next Renewal */}
            {(() => {
              const subscriptionDates = calculateSubscriptionDates(selectedPlan);
              const nextRenewalDate = calculateNextRenewalDate(selectedPlan, subscriptionDates?.startDate);
              if (!nextRenewalDate) return null;

              return (
                <div className="rounded-lg border bg-purple-50 p-4">
                  <h3 className="font-semibold text-lg mb-3 text-purple-800">Próxima Renovação</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-purple-700">Data:</span>
                      <span className="text-sm font-medium text-purple-800">
                        {formatDateToBrazilian(nextRenewalDate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-purple-700">Ciclo:</span>
                      <span className="text-sm font-medium text-purple-800">
                        {getBillingCycleDescription(selectedPlan?.billingCycle)}
                      </span>
                    </div>
                    <div className="mt-3 pt-2 border-t border-purple-200">
                      <div className="text-xs text-purple-600">
                        <span className="font-medium">ℹ️</span> A renovação será automática. Você pode cancelar a
                        qualquer momento.
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Coupon Information */}
            {couponCode && status ? (
              <div className="rounded-lg border bg-muted/50 p-4">
                <h3 className="font-semibold text-lg mb-2">Cupom Aplicado</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Código:</span>
                    <span className="text-sm font-medium">{couponCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Tipo:</span>
                    <span className="text-sm font-medium">
                      {discountType === 'PERCENTAGE'
                        ? 'Desconto percentual'
                        : discountType === 'FIXED'
                        ? 'Desconto fixo'
                        : discountType === 'TRIAL'
                        ? 'Trial'
                        : 'Desconto'}
                    </span>
                  </div>
                  {status === 'TRIAL_COUPON_APPLIED' && trialDays ? (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Benefício:</span>
                      <span className="text-sm font-medium text-green-600">{trialDays} dias de trial ganhos!</span>
                    </div>
                  ) : discountDescription ? (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Benefício:</span>
                      <span className="text-sm font-medium text-green-600">{discountDescription}</span>
                    </div>
                  ) : null}
                </div>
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
                    // Track invoice created
                    event({
                      action: 'invoice_created',
                      category: 'Subscription',
                      label: `Plan - ${selectedPlan.name}`,
                    });
                    setCurrentInvoice(response.data.invoice);
                    setIsInvoiceModalOpen(true);
                    setIsConfirmOpen(false);
                    toast.success('Invoice criada com sucesso! Complete o pagamento em até 2 horas.');
                  } else if (response.data?.status === 'EXISTING_INVOICE_FOUND' && response.data?.invoice) {
                    setCurrentInvoice(response.data.invoice);
                    setIsInvoiceModalOpen(true);
                    setIsConfirmOpen(false);
                    toast.info('Você já possui uma invoice pendente para este plano. Complete o pagamento.');
                  } else if (response.data?.status === 'TRIAL_SUBSCRIPTION_CREATED') {
                    // Track trial subscription
                    trackConversion('Trial Subscription', 0);
                    event({
                      action: 'trial_started',
                      category: 'Subscription',
                      label: `Plan - ${selectedPlan.name}`,
                    });
                    await useUserStore.getState().getMe();
                    toast.success('Período de teste ativado com sucesso!');
                    setIsConfirmOpen(false);
                  } else {
                    // Track subscription creation
                    trackConversion('Subscription Created', selectedPlan.price?.brl?.price);
                    event({
                      action: 'subscription_created',
                      category: 'Subscription',
                      label: `Plan - ${selectedPlan.name}`,
                      value: selectedPlan.price?.brl?.price,
                    });
                    await useUserStore.getState().getMe();
                    toast.success('Assinatura criada com sucesso');
                    setIsConfirmOpen(false);
                  }
                } catch (error) {
                  // Track subscription error
                  trackError('Subscription creation failed', 'AssinaturaPage');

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
          setPendingInvoice(null); // Clear pending invoice when modal is closed
        }}
        invoice={currentInvoice}
        onPaymentSuccess={async () => {
          await useUserStore.getState().getMe();
          setPendingInvoice(null); // Clear pending invoice on successful payment
          toast.success('Assinatura ativada com sucesso!');
        }}
      />

      {/* Trial Welcome Modal */}
      <TrialWelcomeModal
        isOpen={showTrialWelcomeModal}
        onClose={closeTrialWelcomeModal}
        trialDays={trialDays || 0}
        onContinue={() => {
          closeTrialWelcomeModal();
          router.push('/home');
        }}
      />
    </div>
  );
}
