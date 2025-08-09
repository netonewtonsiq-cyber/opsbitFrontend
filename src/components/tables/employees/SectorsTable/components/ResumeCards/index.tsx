'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ISector } from '@/types/UserIntegrations';
import { BuildingIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';

interface ResumeCardsProps {
  data: ISector[];
  loading?: boolean;
}

export default function ResumeCards({ data = [], loading = false }: ResumeCardsProps) {
  // Calculate statistics
  const totalSectors = data.length;
  const activeSectors = data.filter((sector) => sector.isActive).length;
  const inactiveSectors = data.filter((sector) => !sector.isActive).length;

  const cards = [
    {
      title: 'Total de Setores',
      value: totalSectors,
      icon: BuildingIcon,
    },
    {
      title: 'Setores Ativos',
      value: activeSectors,
      icon: CheckCircleIcon,
    },
    {
      title: 'Setores Inativos',
      value: inactiveSectors,
      icon: XCircleIcon,
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Carregando...</CardTitle>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 bg-gray-200 rounded mb-1"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index} className={`border ${card.borderColor} ${card.bgColor} hover:shadow-lg transition-shadow`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">{card.title}</CardTitle>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <span className={`text-2xl font-bold ${card.color}`}>{card.value}</span>
                {card.title === 'Setores Ativos' && activeSectors > 0 && (
                  <Badge className="bg-green-100 text-green-800 border-green-200">
                    {Math.round((activeSectors / totalSectors) * 100)}%
                  </Badge>
                )}
                {card.title === 'Setores Inativos' && inactiveSectors > 0 && (
                  <Badge className="bg-red-100 text-red-800 border-red-200">
                    {Math.round((inactiveSectors / totalSectors) * 100)}%
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
