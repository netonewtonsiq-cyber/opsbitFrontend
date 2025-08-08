'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IFunction } from '@/types/Function';
import { BriefcaseIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';

interface ResumeCardsProps {
  data: IFunction[];
  loading?: boolean;
}

export default function ResumeCards({ data = [], loading = false }: ResumeCardsProps) {
  // Calculate statistics
  const totalFunctions = data.length;
  const activeFunctions = data.filter((func) => func.isActive).length;
  const inactiveFunctions = data.filter((func) => !func.isActive).length;

  const cards = [
    {
      title: 'Total de Funções',
      value: totalFunctions,
      icon: BriefcaseIcon,
      color: 'text-blue-600',
    },
    {
      title: 'Funções Ativas',
      value: activeFunctions,
      icon: CheckCircleIcon,
      color: 'text-green-600',
    },
    {
      title: 'Funções Inativas',
      value: inactiveFunctions,
      icon: XCircleIcon,
      color: 'text-red-600',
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
                {card.title === 'Funções Ativas' && activeFunctions > 0 && totalFunctions > 0 && (
                  <Badge className="bg-green-100 text-green-800 border-green-200">
                    {Math.round((activeFunctions / totalFunctions) * 100)}%
                  </Badge>
                )}
                {card.title === 'Funções Inativas' && inactiveFunctions > 0 && totalFunctions > 0 && (
                  <Badge className="bg-red-100 text-red-800 border-red-200">
                    {Math.round((inactiveFunctions / totalFunctions) * 100)}%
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
