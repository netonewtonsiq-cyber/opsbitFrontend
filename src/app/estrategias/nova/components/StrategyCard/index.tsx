'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Info } from 'lucide-react';
import Image from 'next/image';

export default function StrategyCard({
  title,
  iconUrl,
  shortDescription,
  longDescription,
  isLaunchingSoon,
  selected,
  onClick,
}: {
  title: string;
  iconUrl?: string;
  shortDescription: string;
  longDescription: string;
  isLaunchingSoon: boolean;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <Card
      className={cn(
        'relative h-full cursor-pointer transition-colors',
        selected ? 'border-primary' : 'hover:bg-accent/40',
        isLaunchingSoon && 'opacity-60 cursor-not-allowed',
      )}
      onClick={onClick}
      role="button"
      aria-disabled={isLaunchingSoon}
      aria-pressed={selected}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            {title}
            {isLaunchingSoon && (
              <Badge variant="outline" className="text-xs">
                Em breve
              </Badge>
            )}
          </span>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" onClick={(e) => e.stopPropagation()}>
                <Info />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{shortDescription}</DialogDescription>
              </DialogHeader>

              {iconUrl && (
                <Image src={iconUrl} alt={title} width={100} height={100} className="mb-2 w-100" unoptimized />
              )}
              <div className="text-sm leading-relaxed">{longDescription}</div>
            </DialogContent>
          </Dialog>
        </CardTitle>
        <CardDescription>{shortDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-xs">
          <li>Risco limitado ao prêmio.</li>
          <li>Exposição direcional ao mercado.</li>
          <li>Uso comum em estratégias de hedge.</li>
        </ul> */}

        {selected && (
          <CardAction>
            <Badge variant="outline" className="text-primary text-sm bg-primary/10">
              Selecionado
            </Badge>
          </CardAction>
        )}
      </CardContent>
    </Card>
  );
}
