'use client';

import ApiTokenInput from '@/components/forms/ApiTokenInput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IUserIntegrationsDeribit } from '@/types/UserIntegrations';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';

interface DeribitFormProps {
  defaultValues?: Partial<IUserIntegrationsDeribit>;
  onSubmit?: (data: IUserIntegrationsDeribit, isValid: boolean) => void;
}

export default function DeribitForm({ defaultValues, onSubmit }: DeribitFormProps) {
  const {
    register,
    watch,
    formState: { errors, isValid },
  } = useForm<IUserIntegrationsDeribit>({
    mode: 'onChange',
    defaultValues: {
      name: defaultValues?.name ?? '',
      clientId: defaultValues?.clientId ?? '',
      clientSecret: defaultValues?.clientSecret ?? '',
    },
  });

  const watched = watch(['name', 'clientId', 'clientSecret']);

  const payload = useMemo<IUserIntegrationsDeribit>(() => {
    const [name, clientId, clientSecret] = watched as [string, string, string];
    return {
      name: name || undefined,
      clientId,
      clientSecret,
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
    </div>
  );
}
