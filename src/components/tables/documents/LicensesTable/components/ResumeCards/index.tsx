'use client';

import { ResumeCard } from '@/components/cards/resume-card';
import { LicenseResume } from '@/types/DocumentLicense';
import { AlertTriangle, CheckCircle, FileCheck, FileX } from 'lucide-react';

interface LicenseResumeCardsProps {
  resume: LicenseResume | null;
  isLoading: boolean;
}

export function LicenseResumeCards({ resume, isLoading }: LicenseResumeCardsProps) {
  if (!resume) {
    return null;
  }

  const cards = [
    {
      title: 'Total de Licenças',
      value: resume.totalLicenses.toString(),
      description: 'Licenças cadastradas',
      icon: FileCheck,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Licenças Ativas',
      value: resume.totalActiveLicenses.toString(),
      description: 'Em vigor atualmente',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    // {
    //   title: 'Sem Vencimento',
    //   value: resume.licensesWithoutExpires,
    //   description: 'Válidas indefinidamente',
    //   icon: Infinity,
    //   color: 'text-purple-600',
    //   bgColor: 'bg-purple-50',
    // },
    {
      title: 'Vencidas',
      value: resume.expiredLicenses.toString(),
      description: 'Necessitam renovação',
      icon: FileX,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Vencendo em 30 dias',
      value: resume.licensesExpiringIn30Days.toString(),
      description: 'Atenção necessária',
      icon: AlertTriangle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
      {cards.map((card) => {
        return <ResumeCard key={card.title} card={card} isLoading={isLoading} />;
      })}
    </div>
  );
}
