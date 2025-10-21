import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useIntegrationTypesStore } from '@/store/integrationTypes.store';
import { useUserIntegrationsStore } from '@/store/userIntegrations.store';
import { IIntegrationTypes, IntegrationTypesEnum } from '@/types/IntegrationTypes';
import { IUserIntegrations } from '@/types/UserIntegrations';
import { Plus, Settings } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';

interface IntegrationSelectProps {
  selectedIntegrationId: string;
  onChange: (payload: { integrationId: string; integrationType: IIntegrationTypes | undefined }) => void;
}

export default function IntegrationSelect({ selectedIntegrationId, onChange }: IntegrationSelectProps) {
  const router = useRouter();
  const { userIntegrations, get: getUserIntegrations } = useUserIntegrationsStore();
  const { integrationTypes, get: getIntegrationTypes } = useIntegrationTypesStore();

  React.useEffect(() => {
    if (!userIntegrations || userIntegrations.length === 0) {
      getUserIntegrations();
    }
    if (!integrationTypes || integrationTypes.length === 0) {
      getIntegrationTypes();
    }
    if (userIntegrations && userIntegrations.length > 0 && selectedIntegrationId === 'ALL') {
      handleIntegrationSelect(userIntegrations[0]._id || '');
    }
  }, [integrationTypes, userIntegrations]);

  const handleIntegrationSelect = (integrationId: string) => {
    const selectedIntegration = userIntegrations.find((ui) => ui._id === integrationId);
    const integrationType = integrationTypes.find((it) => it._id === selectedIntegration?.integrationId);

    onChange({
      integrationId,
      integrationType,
    });
  };

  const handleGoToIntegrations = () => {
    router.push('/integracoes');
  };

  const integrationsTyperAllowed = integrationTypes.filter(
    (it) => it.isActive && [IntegrationTypesEnum.BYBIT, IntegrationTypesEnum.DERIBIT].includes(it.slug || ''),
  );

  const filteredUserIntegrations = userIntegrations.filter(
    (ui) =>
      ui.isActive && ui.isEnabled && integrationsTyperAllowed.map((it) => it._id).includes(ui.integrationId || ''),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Selecionar Integração API
        </CardTitle>
        <CardDescription>
          Escolha uma integração para filtrar as opções disponíveis ou mantenha &quot;Todas&quot; para ver todas as
          opções.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {filteredUserIntegrations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center gap-4">
            <div className="p-3 rounded-full bg-muted">
              <Settings className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Nenhuma integração configurada</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Você precisa configurar pelo menos uma integração com uma exchange para selecionar opções.
              </p>
              <Button onClick={handleGoToIntegrations} className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Criar Integração
              </Button>
            </div>
          </div>
        ) : (
          <Select value={selectedIntegrationId || 'ALL'} onValueChange={handleIntegrationSelect}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione uma integração..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todas as Integrações</SelectItem>
              {filteredUserIntegrations.map((integration: IUserIntegrations) => {
                const integrationType = integrationTypes.find(
                  (it: IIntegrationTypes) => it._id === integration.integrationId,
                );
                const displayName =
                  integration.integrationData?.name ||
                  integrationType?.name ||
                  `Integração ${integrationType?.slug || 'Desconhecida'}`;

                return (
                  <SelectItem key={integration._id} value={integration._id || ''}>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {integrationType?.slug || 'N/A'}
                      </Badge>
                      {displayName}
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        )}
      </CardContent>
    </Card>
  );
}
