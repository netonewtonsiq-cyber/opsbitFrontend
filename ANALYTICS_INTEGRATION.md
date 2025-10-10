# Vercel Analytics Integration

This project now includes Vercel Analytics for tracking user behavior and application insights.

## Setup

The analytics integration is already configured and ready to use:

1. **Package**: `@vercel/analytics` is installed and configured
2. **Component**: `<Analytics />` is added to the root layout
3. **Utility**: Custom analytics utility is available at `@/lib/analytics`

## Usage

### Basic Analytics

The basic analytics will automatically track:

- Page views
- User sessions
- Performance metrics
- Core Web Vitals

### Custom Event Tracking

Use the analytics utility to track custom events:

```typescript
import { analytics } from '@/lib/analytics';

// Track page views
analytics.page('dashboard', { section: 'overview' });

// Track user actions
analytics.action('button_click', { buttonName: 'submit_form' });

// Track trading events
analytics.trading.strategyCreated('covered_call', {
  strikePrice: 50000,
  expiration: '2024-01-15',
});

// Track engagement
analytics.engagement.buttonClick('subscribe', 'pricing_page');
analytics.engagement.modalOpened('strategy_modal', 'dashboard');

// Track errors
analytics.error('api_error', 'Failed to fetch user data', {
  endpoint: '/api/user',
  status: 500,
});
```

### Available Tracking Methods

#### Trading Events

- `strategyCreated(strategyType, properties)`
- `strategyExecuted(strategyType, properties)`
- `integrationConnected(integrationType, properties)`
- `subscriptionUpgraded(planType, properties)`

#### Engagement Events

- `buttonClick(buttonName, location)`
- `modalOpened(modalName, trigger)`
- `formSubmitted(formName, success)`

#### Error Tracking

- `error(errorType, errorMessage, context)`

## Environment Configuration

Vercel Analytics works automatically in production when deployed to Vercel. For local development, analytics events are logged to the console.

## Privacy

Vercel Analytics is privacy-focused and GDPR compliant. It doesn't collect personal information and respects user privacy settings.

## Viewing Analytics

1. Deploy your application to Vercel
2. Go to your Vercel dashboard
3. Select your project
4. Navigate to the "Analytics" tab
5. View real-time and historical data

## Example Integration

See `src/components/buttons/loginWithGoogle.tsx` for an example of how analytics is integrated into existing components.
