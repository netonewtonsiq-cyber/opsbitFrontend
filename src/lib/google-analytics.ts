// Google Analytics tracking utilities

export const GA_MEASUREMENT_ID = 'G-29YEERTL39';

// Type definitions for Google Analytics
declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string | Date,
      config?: Record<string, unknown>,
    ) => void;
    dataLayer: unknown[];
  }
}

/**
 * Track page views
 * @param url - The page URL
 */
export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: url,
    });
  }
};

/**
 * Track custom events
 * @param action - The action being tracked
 * @param category - The category of the event
 * @param label - Optional label for the event
 * @param value - Optional numeric value
 */
export const event = ({
  action,
  category,
  label,
  value,
}: {
  action: string;
  category: string;
  label?: string;
  value?: number;
}) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

/**
 * Track button clicks
 */
export const trackButtonClick = (buttonName: string, location?: string) => {
  event({
    action: 'click',
    category: 'Button',
    label: `${buttonName}${location ? ` - ${location}` : ''}`,
  });
};

/**
 * Track form submissions
 */
export const trackFormSubmit = (formName: string, success: boolean) => {
  event({
    action: success ? 'submit_success' : 'submit_error',
    category: 'Form',
    label: formName,
  });
};

/**
 * Track user login
 */
export const trackLogin = (method: string) => {
  event({
    action: 'login',
    category: 'User',
    label: method,
  });
};

/**
 * Track user signup
 */
export const trackSignup = (method: string) => {
  event({
    action: 'signup',
    category: 'User',
    label: method,
  });
};

/**
 * Track errors
 */
export const trackError = (errorMessage: string, errorLocation?: string) => {
  event({
    action: 'error',
    category: 'Error',
    label: `${errorMessage}${errorLocation ? ` - ${errorLocation}` : ''}`,
  });
};

/**
 * Track custom conversions
 */
export const trackConversion = (conversionName: string, value?: number) => {
  event({
    action: 'conversion',
    category: 'Conversion',
    label: conversionName,
    value: value,
  });
};
