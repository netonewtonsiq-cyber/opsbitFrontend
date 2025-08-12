'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IInsurance } from '@/types/Insurances';
import { Check, ShieldCheck } from 'lucide-react';

function formatNumber(value?: number) {
  if (value === undefined || value === null) return '-';
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 }).format(value);
}

function formatDate(value?: Date | string) {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('pt-BR');
}

export default function InsuranceCard({
  insurance,
  setSelectedInsurance,
  selectedInsurance,
}: {
  insurance: IInsurance;
  setSelectedInsurance: (insurance: IInsurance) => void;
  selectedInsurance: IInsurance | null;
}) {
  return (
    <Card key={insurance._id || `${insurance.source}-${insurance.data?.instrument_name}`} className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight">{insurance.data?.instrument_name || '-'}</CardTitle>
          <span className="text-xs text-muted-foreground">{insurance.data?.instrument_name || '-'}</span>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-muted-foreground">Último</div>
          <div className="font-medium">{formatNumber(insurance.data?.last)} btc</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Strike</div>
          <div className="font-medium">{insurance.data?.instrument_name?.split('-')[1] || '-'}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Contratos</div>
          <div className="font-medium">{formatNumber(insurance.data?.volume)}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">OI</div>
          <div className="font-medium">{formatNumber(insurance.data?.open_interest)}</div>
        </div>
        <div className="col-span-2">
          <div className="text-xs text-muted-foreground">Preço atualizado em</div>
          <div className="font-medium">{formatDate(insurance.updatedAt || insurance.createdAt)}</div>
        </div>

        <div className="col-span-2">
          <div className="text-xs text-muted-foreground">Valor protegido (usd)</div>
          <div className="font-medium">{formatNumber(insurance.data?.protected_value)}</div>
        </div>

        <div className="col-span-2">
          <Button
            variant="outline"
            className={`w-full hover:bg-background hover:border-primary hover:text-primary ${
              selectedInsurance?._id === insurance._id
                ? 'bg-primary text-primary-foreground border-primary hover:bg-primary hover:text-primary-foreground'
                : ''
            }`}
            onClick={() => setSelectedInsurance(insurance)}
          >
            {selectedInsurance?._id === insurance._id ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {selectedInsurance?._id === insurance._id ? <span>Selecionado</span> : <span>Selecionar seguro</span>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
