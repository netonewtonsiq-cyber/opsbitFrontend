import { track } from '@vercel/analytics';

/**
 * Analytics utility functions for tracking custom events
 */

// Type definitions for analytics properties
interface BaseProperties {
  [key: string]: string | number | boolean | null | undefined;
}

interface StrategyProperties extends BaseProperties {
  strategyName?: string;
  amount?: number;
  currency?: string;
  exchange?: string;
}

interface IntegrationProperties extends BaseProperties {
  exchange?: string;
  status?: string;
  errorMessage?: string;
}

interface SubscriptionProperties extends BaseProperties {
  previousPlan?: string;
  amount?: number;
  currency?: string;
  paymentMethod?: string;
}

interface ErrorContext extends BaseProperties {
  component?: string;
  userId?: string;
  timestamp?: string;
  userAgent?: string;
}

export const analytics = {
  page: (name: string, properties?: BaseProperties) => {
    track('page_view', { name, ...properties });
  },

  action: (action: string, properties?: BaseProperties) => {
    track('action', { action, ...properties });
  },

  trading: {
    strategyCreated: (strategyType: string, properties?: StrategyProperties) => {
      track('strategy_created', { strategyType, ...properties });
    },
    strategyExecuted: (strategyType: string, properties?: StrategyProperties) => {
      track('strategy_executed', { strategyType, ...properties });
    },
    integrationConnected: (integrationType: string, properties?: IntegrationProperties) => {
      track('integration_connected', { integrationType, ...properties });
    },
    subscriptionUpgraded: (planType: string, properties?: SubscriptionProperties) => {
      track('subscription_upgraded', { planType, ...properties });
    },
  },

  engagement: {
    buttonClick: (buttonName: string, location?: string) => {
      track('button_click', { buttonName, location: location || '' });
    },
    modalOpened: (modalName: string, trigger?: string) => {
      track('modal_opened', { modalName, trigger: trigger || '' });
    },
    formSubmitted: (formName: string, success: boolean) => {
      track('form_submitted', { formName, success });
    },
  },

  error: (errorType: string, errorMessage: string, context?: ErrorContext) => {
    track('error', { errorType, errorMessage, ...context });
  },
};

export default analytics;
