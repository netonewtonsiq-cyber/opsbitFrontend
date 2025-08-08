import type { IntegrationStatus } from '@/components/cards/integration-card';

export interface Integration {
  id: string;
  name: string;
  provider: string;
  description?: string;
  status: IntegrationStatus;
  updatedAt?: string;
  apiKey?: string;
  scopes?: string[];
}
