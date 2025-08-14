'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText } from 'lucide-react';

interface ResumeCardProps {
  card: {
    title: string;
    value: string;
    description: string;
    bgColor: string;
    color: string;
    icon?: React.ElementType;
  };
  isLoading: boolean;
}

export function ResumeCard({ card, isLoading }: ResumeCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-16 mb-1" />
          <Skeleton className="h-3 w-24" />
        </CardContent>
      </Card>
    );
  }

  if (!card) {
    return null;
  }

  const Icon = card?.icon || FileText;

  return (
    <Card key={card.title} className="hover:shadow-md transition-shadow gap-0">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0">
        <CardTitle className="text-sm font-medium text-gray-300">
          <span className="text-2xl font-bold mr-2 text-white">{card.value || '0'}</span>
          <br />
          {card.title}
        </CardTitle>
        <div className={`p-2 rounded-full ${card.bgColor || 'bg-gray-100'}`}>
          <Icon className={`h-4 w-4 ${card.color || 'text-gray-500'}`} />
        </div>
      </CardHeader>
      <CardContent className="pt-0 mt-0">
        <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
      </CardContent>
    </Card>
  );
}
