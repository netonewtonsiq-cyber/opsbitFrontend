'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  PencilLine,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import * as React from 'react';

export type IntegrationStatus = 'connected' | 'pending' | 'error';

export interface IntegrationCardProps {
  id: string;
  name: string;
  provider: string;
  description?: string;
  status: IntegrationStatus;
  updatedAt?: string; // formatted date string
  apiKey?: string;
  scopes?: string[]; // e.g., ["read", "trade", "withdraw"]
  isEnabled?: boolean;
  className?: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

function getStatusMeta(status: IntegrationStatus) {
  switch (status) {
    case 'connected':
      return {
        label: 'Conectado',
        Icon: CheckCircle2,
        className: 'text-emerald-500',
        badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
      };
    case 'pending':
      return {
        label: 'Pendente',
        Icon: Clock3,
        className: 'text-amber-500',
        badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
      };
    case 'error':
    default:
      return {
        label: 'Erro',
        Icon: AlertCircle,
        className: 'text-red-500',
        badgeClass: 'bg-red-500/15 text-red-400 border-red-500/20',
      };
  }
}

export default function IntegrationCard({
  id,
  name,
  provider,
  description,
  status,
  apiKey,
  scopes = [],
  isEnabled,
  className,
  onEdit,
  onDelete,
}: IntegrationCardProps) {
  const [showKey, setShowKey] = React.useState(false);
  const masked = React.useMemo(() => (apiKey ? '•'.repeat(Math.max(12, Math.min(apiKey.length, 24))) : ''), [apiKey]);

  const { Icon, label } = getStatusMeta(status);

  const handleCopy = async () => {
    if (!apiKey) return;
    try {
      await navigator.clipboard.writeText(apiKey);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Card className={cn('relative', className)}>
      <CardHeader className="grid grid-cols-[auto_1fr_auto] gap-3 items-start">
        <div className="mt-0.5">
          <TrendingUp className="w-6 h-6 text-primary" />
        </div>
        <div className="flex flex-col">
          <CardTitle className="text-base text-foreground">{name}</CardTitle>
          <CardDescription className="text-xs">{provider}</CardDescription>
        </div>
        <CardAction className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onEdit?.(id)}>
                  <PencilLine className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Editar</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 hidden"
                  onClick={() => onDelete?.(id)}
                  disabled
                  style={{
                    opacity: 0,
                    display: 'none',
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Remover</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4 -mt-2">
        <div className="flex items-center gap-2 text-sm">
          <Icon className={cn('w-4 h-4', getStatusMeta(status).className)} />
          <span className={cn('font-medium', getStatusMeta(status).className)}>{label}</span>

          <span
            className={cn(
              'ml-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
              !!isEnabled
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                : 'bg-red-500/10 text-red-500 border-red-500/20',
            )}
          >
            {!!isEnabled ? 'Ativa' : 'Inativa'}
          </span>
        </div>

        {description ? <p className="text-sm text-muted-foreground leading-relaxed">{description}</p> : null}

        {typeof apiKey !== 'undefined' && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 flex-1">
              <div className="rounded-md border bg-muted/30 px-2 py-2 text-muted-foreground">
                <KeyRound className="w-4 h-4" />
              </div>
              <div className="relative w-full">
                <Input value={showKey ? apiKey : masked} readOnly className="pr-20" aria-label="API Key" />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setShowKey((s) => !s)}
                        >
                          {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{showKey ? 'Ocultar' : 'Revelar'}</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                          <Copy className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Copiar</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </div>
          </div>
        )}

        {scopes.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {scopes.map((scope) => (
              <Badge key={scope} variant="secondary" className="bg-muted text-foreground/90">
                {scope}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
