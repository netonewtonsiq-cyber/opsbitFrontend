'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IInsurance } from '@/types/Insurances';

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

export default function InsuranceCard({ insurance }: { insurance: IInsurance }) {
  return (
    <Card key={insurance._id || `${insurance.source}-${insurance.data?.instrument_name}`} className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight">{insurance.data?.instrument_name || '-'}</CardTitle>
          {insurance.source ? <Badge variant="secondary">{insurance.source}</Badge> : null}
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
      </CardContent>
    </Card>
  );
}
