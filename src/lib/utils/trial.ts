import { IPlans } from '@/types/Plans';
import { IUser } from '@/types/User';

/**
 * Calculates the remaining trial days for a user
 * @param user - User object with trial information
 * @returns Number of days remaining in trial, or null if not in trial
 */
export function getRemainingTrialDays(user: IUser | null): number | null {
  if (!user?.trial?.isTrialing || !user.trial.trialEndsAt) {
    return null;
  }

  const now = new Date();
  const trialEndDate = new Date(user.trial.trialEndsAt);

  // If trial has already ended
  if (trialEndDate <= now) {
    return 0;
  }

  // Calculate remaining days
  const diffTime = trialEndDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
}

/**
 * Checks if user is currently in trial period
 * @param user - User object with trial information
 * @returns Boolean indicating if user is in trial
 */
export function isUserInTrial(user: IUser | null): boolean {
  if (!user?.trial?.isTrialing || !user.trial.trialEndsAt) {
    return false;
  }

  const now = new Date();
  const trialEndDate = new Date(user.trial.trialEndsAt);

  return trialEndDate > now;
}

/**
 * Calculates the remaining subscription days for a user
 * @param user - User object with subscription information
 * @returns Number of days remaining in subscription, or null if not active
 */
export function getRemainingSubscriptionDays(user: IUser | null): number | null {
  if (!user?.subscription?.isActive || !user.subscription.subscriptionEndsAt) {
    return null;
  }

  const now = new Date();
  const subscriptionEndDate = new Date(user.subscription.subscriptionEndsAt);

  // If subscription has already ended
  if (subscriptionEndDate <= now) {
    return 0;
  }

  // Calculate remaining days
  const diffTime = subscriptionEndDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
}

/**
 * Checks if user has an active subscription
 * @param user - User object with subscription information
 * @returns Boolean indicating if user has active subscription
 */
export function isUserSubscriptionActive(user: IUser | null): boolean {
  if (!user?.subscription?.isActive || !user.subscription.subscriptionEndsAt) {
    return false;
  }

  const now = new Date();
  const subscriptionEndDate = new Date(user.subscription.subscriptionEndsAt);

  return subscriptionEndDate > now;
}

/**
 * Calculates subscription start and end dates based on plan
 * @param plan - Plan object with access information
 * @returns Object with startDate and endDate, or null if invalid plan
 */
export function calculateSubscriptionDates(plan: IPlans | null): { startDate: Date; endDate: Date } | null {
  if (!plan?.access?.daysOfAccess || plan.access.daysOfAccess <= 0) {
    return null;
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(startDate.getDate() + plan.access.daysOfAccess);

  return { startDate, endDate };
}

/**
 * Formats a date to Brazilian format
 * @param date - Date to format
 * @returns Formatted date string in Brazilian format
 */
export function formatDateToBrazilian(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Formats a date to Brazilian format with time
 * @param date - Date to format
 * @returns Formatted date string in Brazilian format with time
 */
export function formatDateTimeToBrazilian(date: Date): string {
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Calculates the next renewal date based on billing cycle
 * @param plan - Plan object with billing cycle information
 * @param startDate - Start date of the subscription (defaults to current date)
 * @returns Next renewal date, or null if no renewal (lifetime plans)
 */
export function calculateNextRenewalDate(plan: IPlans | null, startDate: Date = new Date()): Date | null {
  if (!plan?.billingCycle) {
    return null;
  }

  const renewalDate = new Date(startDate);

  switch (plan.billingCycle) {
    case 'monthly':
      renewalDate.setMonth(renewalDate.getMonth() + 1);
      break;
    case 'semesterly':
      renewalDate.setMonth(renewalDate.getMonth() + 6);
      break;
    case 'yearly':
      renewalDate.setFullYear(renewalDate.getFullYear() + 1);
      break;
    case 'lifetime':
    case 'none':
      return null; // No renewal for lifetime or trial plans
    default:
      return null;
  }

  return renewalDate;
}

/**
 * Gets the billing cycle description in Portuguese
 * @param billingCycle - Billing cycle string
 * @returns Portuguese description of the billing cycle
 */
export function getBillingCycleDescription(billingCycle: string | undefined): string {
  switch (billingCycle) {
    case 'monthly':
      return 'Mensal';
    case 'semesterly':
      return 'Semestral';
    case 'yearly':
      return 'Anual';
    case 'lifetime':
      return 'Vitalício';
    case 'none':
      return 'Sem renovação';
    default:
      return billingCycle || 'Não especificado';
  }
}
