'use client';

import ApiTokenInput from '@/components/forms/ApiTokenInput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IUserIntegrationsBybit } from '@/types/UserIntegrations';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';

interface BybitFormProps {
  defaultValues?: Partial<IUserIntegrationsBybit>;
  onSubmit?: (data: IUserIntegrationsBybit, isValid: boolean) => void;
}

export default function BybitForm({ defaultValues, onSubmit }: BybitFormProps) {
  const {
    register,
    watch,
    formState: { errors, isValid },
  } = useForm<IUserIntegrationsBybit>({
    mode: 'onChange',
    defaultValues: {
      name: defaultValues?.name ?? '',
      apiKey: defaultValues?.apiKey ?? '',
      apiSecret: defaultValues?.apiSecret ?? '',
      useTestnet: defaultValues?.useTestnet ?? false,
      demoTrading: defaultValues?.demoTrading ?? false,
    },
  });

  const watched = watch(['name', 'apiKey', 'apiSecret', 'useTestnet', 'demoTrading']);

  const payload = useMemo<IUserIntegrationsBybit>(() => {
    const [name, apiKey, apiSecret, useTestnet, demoTrading] = watched as [string, string, string, boolean, boolean];
    return {
      name: name || undefined,
      apiKey,
      apiSecret,
      useTestnet,
      demoTrading,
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
        <Input id="name" placeholder="Ex.: Minha conta Bybit" {...register('name')} />
      </div>

      <div>
        <Label htmlFor="apiKey" className="mb-1 block">
          API Key
        </Label>
        <ApiTokenInput
          id="apiKey"
          placeholder="Cole sua API Key"
          {...register('apiKey', { required: 'API Key é obrigatório' })}
        />
        {errors.apiKey && <p className="text-xs text-red-500 mt-1">{errors.apiKey.message}</p>}
      </div>

      <div>
        <Label htmlFor="apiSecret" className="mb-1 block">
          API Secret
        </Label>
        <ApiTokenInput
          id="apiSecret"
          placeholder="Cole sua API Secret"
          {...register('apiSecret', { required: 'API Secret é obrigatório' })}
        />
        {errors.apiSecret && <p className="text-xs text-red-500 mt-1">{errors.apiSecret.message}</p>}
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="useTestnet">Usar Testnet</Label>
          <p className="text-xs text-muted-foreground">Ative para usar o ambiente de testes da Bybit</p>
        </div>
        <Switch
          id="useTestnet"
          checked={watched[3]}
          onCheckedChange={(checked) => {
            const event = { target: { name: 'useTestnet', value: checked } } as any;
            register('useTestnet').onChange(event);
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="demoTrading">Trading Demo</Label>
          <p className="text-xs text-muted-foreground">Ative para usar o modo de demonstração</p>
        </div>
        <Switch
          id="demoTrading"
          checked={watched[4]}
          onCheckedChange={(checked) => {
            const event = { target: { name: 'demoTrading', value: checked } } as any;
            register('demoTrading').onChange(event);
          }}
        />
      </div>
    </div>
  );
}
