'use client';

import IntegrationCard from '@/components/cards/integration-card';
import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import EditIntegrationModal from '@/components/modals/EditIntegrationModal';
import IntegrationModal from '@/components/modals/IntegrationModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { event } from '@/lib/google-analytics';
import { useIntegrationTypesStore } from '@/store/integrationTypes.store';
import { useUserIntegrationsStore } from '@/store/userIntegrations.store';
import { UserIntegrationsStatusEnum } from '@/types/UserIntegrations';
import { Plug, Plus, Search } from 'lucide-react';
import * as React from 'react';

export default function IntegracoesScreen() {
  const [query, setQuery] = React.useState('');
  const [status, setStatus] = React.useState<string>('all');
  const [openModal, setOpenModal] = React.useState(false);
  const [editing, setEditing] = React.useState<{ open: boolean; id?: string }>(() => ({ open: false }));
  const [deleting, setDeleting] = React.useState<{ open: boolean; id?: string }>(() => ({ open: false }));

  const { get: getIntegrationTypes, integrationTypes, isLoading: isLoadingTypes } = useIntegrationTypesStore();
  const { get: getUserIntegrations, userIntegrations, isLoading: isLoadingUser } = useUserIntegrationsStore();

  // Map userIntegrations to IntegrationCard props
  const cards = React.useMemo(() => {
    return userIntegrations.map((ui) => {
      const type = integrationTypes.find((t) => t._id === ui.integrationId);
      const mappedStatus: 'connected' | 'pending' | 'error' =
        ui.status === UserIntegrationsStatusEnum.ACTIVE
          ? 'connected'
          : ui.status === UserIntegrationsStatusEnum.PENDING
          ? 'pending'
          : 'error';
      return {
        id: ui._id || `${ui.integrationId}`,
        name: ui.integrationData?.name || type?.name || 'Integração',
        provider: type?.slug || type?.name || '—',
        description: type?.description,
        status: mappedStatus,
        isEnabled: ui.isEnabled,
        updatedAt: ui.updatedAt ? new Date(ui.updatedAt).toLocaleString('pt-BR') : undefined,
        scopes: [],
      };
    });
  }, [userIntegrations, integrationTypes]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return cards.filter((it) => {
      const matchesQuery = q
        ? [it.name, it.provider, it.description ?? '', it.scopes?.join(' ') ?? ''].join(' ').toLowerCase().includes(q)
        : true;
      const matchesStatus = status === 'all' ? true : it.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [query, status, cards]);

  const editingIntegration = React.useMemo(() => {
    if (!editing.open || !editing.id) return null;
    return userIntegrations.find((ui) => ui._id === editing.id) || null;
  }, [editing, userIntegrations]);

  const deletingIntegration = React.useMemo(() => {
    if (!deleting.open || !deleting.id) return null;
    return userIntegrations.find((ui) => ui._id === deleting.id) || null;
  }, [deleting, userIntegrations]);

  React.useEffect(() => {
    getUserIntegrations();
  }, [getUserIntegrations]);

  React.useEffect(() => {
    // Ensure we have integration types to enrich cards
    if (integrationTypes.length === 0) {
      getIntegrationTypes();
    }
  }, [integrationTypes.length, getIntegrationTypes]);

  const isLoading = isLoadingUser || (integrationTypes.length === 0 && isLoadingTypes);
  const isEmpty = !isLoading && userIntegrations.length === 0;

  const handleOpenNewIntegration = () => {
    event({
      action: 'click',
      category: 'Integration',
      label: 'Open New Integration Modal',
    });
    setOpenModal(true);
  };

  const handleDeleteIntegration = async (id: string) => {
    if (!id) return;
    const ok = await useUserIntegrationsStore.getState().remove(id);
    if (ok) {
      event({
        action: 'delete',
        category: 'Integration',
        label: 'Integration Deleted',
      });
      setDeleting({ open: false });
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Integrações</h1>
          <p className="text-sm text-muted-foreground">Gerencie suas conexões com exchanges e serviços</p>
        </div>

        <Button
          className="bg-primary hover:bg-[#00e685] text-primary-foreground rounded-[0.5rem]"
          onClick={handleOpenNewIntegration}
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Integração
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-end">
        <div className="flex-1">
          <Label htmlFor="search" className="sr-only">
            Buscar integrações
          </Label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Buscar integrações..."
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="w-full md:w-[220px]">
          <Label className="mb-1 block">Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="connected">Conectado</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="error">Erro</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading &&
          Array.from({ length: 6 }).map((_, idx) => (
            <div key={`skeleton-${idx}`} className="rounded-lg border p-4">
              <div className="grid grid-cols-[auto_1fr_auto] gap-3 items-start">
                <Skeleton className="h-6 w-6 rounded-md" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </div>
              </div>
              <div className="space-y-3 mt-4">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16 ml-auto" />
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}

        {!isLoading && isEmpty && (
          <div className="col-span-full rounded-lg border p-10 flex flex-col items-center justify-center text-center gap-3">
            <div className="p-3 rounded-full bg-muted">
              <Plug className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">Nenhuma integração ainda</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Conecte uma exchange ou serviço para começar a acompanhar suas integrações.
            </p>
            <Button
              className="mt-2 bg-primary hover:bg-[#00e685] text-primary-foreground rounded-[0.5rem]"
              onClick={handleOpenNewIntegration}
            >
              <Plus className="w-4 h-4 mr-2" /> Nova Integração
            </Button>
          </div>
        )}

        {!isLoading && !isEmpty && filtered.length === 0 && (
          <div className="col-span-full rounded-lg border p-10 flex flex-col items-center justify-center text-center gap-2">
            <h3 className="text-lg font-semibold">Nenhuma integração encontrada</h3>
            <p className="text-sm text-muted-foreground">Ajuste a busca ou o filtro de status.</p>
          </div>
        )}

        {!isLoading &&
          !isEmpty &&
          filtered.map((intg) => (
            <IntegrationCard
              key={intg.id}
              {...intg}
              onEdit={(id) => setEditing({ open: true, id })}
              onDelete={(id) => setDeleting({ open: true, id })}
            />
          ))}
      </div>

      <IntegrationModal open={openModal} onOpenChange={setOpenModal} />
      <EditIntegrationModal
        open={editing.open}
        onOpenChange={(open) => setEditing((prev) => ({ ...prev, open }))}
        userIntegration={editingIntegration}
      />

      <ConfirmDeleteModal
        show={deleting.open}
        onClose={() => setDeleting({ open: false })}
        onConfirm={() => deleting.id && handleDeleteIntegration(deleting.id)}
        title="Excluir integração"
        description={
          deletingIntegration?.integrationData?.name
            ? `Tem certeza que deseja excluir a integração "${deletingIntegration.integrationData.name}"?`
            : 'Tem certeza que deseja excluir esta integração?'
        }
      />
    </div>
  );
}
