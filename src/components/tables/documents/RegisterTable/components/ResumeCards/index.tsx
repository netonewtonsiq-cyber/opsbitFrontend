'use client';

import { ResumeCard } from '@/components/cards/resume-card';
import { IRegisterResume } from '@/types/DocumentRegister';
import { Archive, Clock, FileCheck, FileText } from 'lucide-react';

interface RegisterResumeCardsProps {
  resume: IRegisterResume | null;
  isLoading: boolean;
}

export function RegisterResumeCards({ resume, isLoading }: RegisterResumeCardsProps) {
  if (!resume) {
    return null;
  }

  const cards = [
    {
      title: 'Total de Registros',
      value: resume.totalDocumentRegisters.toString(),
      description: 'Registros cadastrados',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Registros Ativos',
      value: resume.totalActiveDocumentRegisters.toString(),
      description: 'Em vigor atualmente',
      icon: FileCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Registros Inativos',
      value: resume.totalArchivedDocumentRegisters.toString(),
      description: 'Documentos Inativos',
      icon: Archive,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
    // {
    //   title: 'Registros Vencidos',
    //   value: resume.expiredDocumentRegisters.toString(),
    //   description: 'Necessitam atenção',
    //   icon: FileX,
    //   color: 'text-red-600',
    //   bgColor: 'bg-red-50',
    // },
    {
      title: 'Registros Recentes',
      value: resume.recentDocumentRegisters.toString(),
      description: 'Criados recentemente',
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      {cards.map((card) => {
        return <ResumeCard key={card.title} card={card} isLoading={isLoading} />;
      })}
    </div>
  );
}
