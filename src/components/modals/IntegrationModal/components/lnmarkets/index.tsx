'use client';

import ApiTokenInput from '@/components/forms/ApiTokenInput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IUserIntegrationsLNMarkets } from '@/types/UserIntegrations';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';

interface LnmarketsFormProps {
  defaultValues?: Partial<IUserIntegrationsLNMarkets>;
  onSubmit?: (data: IUserIntegrationsLNMarkets, isValid: boolean) => void;
}

export default function LnmarketsForm({ defaultValues, onSubmit }: LnmarketsFormProps) {
  const {
    register,
    watch,
    formState: { errors, isValid },
  } = useForm<IUserIntegrationsLNMarkets>({
    mode: 'onChange',
    defaultValues: {
      name: defaultValues?.name ?? '',
      apiKey: defaultValues?.apiKey ?? '',
      apiSecret: defaultValues?.apiSecret ?? '',
      apiPassphrase: defaultValues?.apiPassphrase ?? '',
    },
  });

  // Watch only the fields we care about to build a stable payload
  const watched = watch(['name', 'apiKey', 'apiSecret', 'apiPassphrase']);

  const payload = useMemo<IUserIntegrationsLNMarkets>(() => {
    const [name, apiKey, apiSecret, apiPassphrase] = watched as [string, string, string, string];
    return {
      name: name || undefined,
      apiKey,
      apiSecret,
      apiPassphrase,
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
        <Input id="name" placeholder="Ex.: Minha conta LNMarkets" {...register('name')} />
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
          placeholder="Cole seu API Secret"
          {...register('apiSecret', { required: 'API Secret é obrigatório' })}
        />
        {errors.apiSecret && <p className="text-xs text-red-500 mt-1">{errors.apiSecret.message}</p>}
      </div>

      <div>
        <Label htmlFor="apiPassphrase" className="mb-1 block">
          API Passphrase
        </Label>
        <ApiTokenInput
          id="apiPassphrase"
          placeholder="Cole sua API Passphrase"
          {...register('apiPassphrase', { required: 'API Passphrase é obrigatória' })}
        />
        {errors.apiPassphrase && <p className="text-xs text-red-500 mt-1">{errors.apiPassphrase.message}</p>}
      </div>
    </div>
  );
}
