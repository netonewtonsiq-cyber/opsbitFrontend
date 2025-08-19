'use client';

import ApiTokenInput from '@/components/forms/ApiTokenInput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    },
  });

  const watched = watch(['name', 'apiKey']);

  const payload = useMemo<IUserIntegrationsBybit>(() => {
    const [name, apiKey] = watched as [string, string];
    return {
      name: name || undefined,
      apiKey,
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
    </div>
  );
}
