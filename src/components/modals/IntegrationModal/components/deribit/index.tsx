'use client';

import ApiTokenInput from '@/components/forms/ApiTokenInput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IUserIntegrations } from '@/types/UserIntegrations';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';

interface DeribitFormProps {
  defaultValues?: Partial<IUserIntegrations['integrationData']>;
  onSubmit?: (data: IUserIntegrations['integrationData'], isValid: boolean) => void;
}

export default function DeribitForm({ defaultValues, onSubmit }: DeribitFormProps) {
  const {
    register,
    watch,
    formState: { errors, isValid },
  } = useForm<IUserIntegrations['integrationData']>({
    mode: 'onChange',
    defaultValues: {
      name: defaultValues?.name ?? '',
      clientId: defaultValues?.clientId ?? '',
      clientSecret: defaultValues?.clientSecret ?? '',
      useTestnet: defaultValues?.useTestnet ?? false,
    },
  });

  const watched = watch(['name', 'clientId', 'clientSecret', 'useTestnet']);

  const payload = useMemo<IUserIntegrations['integrationData']>(() => {
    const [name, clientId, clientSecret, useTestnet] = watched as [string, string, string, boolean];
    return {
      name: name || '',
      clientId,
      clientSecret,
      useTestnet,
    };
  }, [watched]);

  const lastEmittedRef = useRef<string>('');

  useEffect(() => {
    if (!onSubmit) return;
    const serialized = JSON.stringify({ payload, isValid });
    if (serialized === lastEmittedRef.current) return;
    lastEmittedRef.current = serialized;
    onSubmit(payload, isValid);
  }, [payload, isValid, onSubmit]);

  return (
    <div className="grid gap-4">
      <div>
        <Label htmlFor="name" className="mb-1 block">
          Nome (opcional)
        </Label>
        <Input id="name" placeholder="Ex.: Minha conta Deribit" {...register('name')} />
      </div>

      <div>
        <Label htmlFor="clientId" className="mb-1 block">
          Client ID
        </Label>
        <Input
          id="clientId"
          placeholder="Cole seu Client ID"
          {...register('clientId', { required: 'Client ID é obrigatório' })}
        />
        {errors.clientId && <p className="text-xs text-red-500 mt-1">{errors.clientId.message}</p>}
      </div>

      <div>
        <Label htmlFor="clientSecret" className="mb-1 block">
          Client Secret
        </Label>
        <ApiTokenInput
          id="clientSecret"
          placeholder="Cole seu Client Secret"
          {...register('clientSecret', { required: 'Client Secret é obrigatório' })}
        />
        {errors.clientSecret && <p className="text-xs text-red-500 mt-1">{errors.clientSecret.message}</p>}
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="useTestnet">Usar Testnet</Label>
          <p className="text-xs text-muted-foreground">Ative para usar o ambiente de testes da Deribit</p>
        </div>
        <Switch
          id="useTestnet"
          checked={watched[3]}
          onCheckedChange={(checked) => {
            const event = { target: { name: 'useTestnet', value: checked } };
            register('useTestnet').onChange(event);
          }}
        />
      </div>
    </div>
  );
}
