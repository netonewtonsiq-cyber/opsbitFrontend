'use client';

import { ResumeCard } from '@/components/cards/resume-card';
import { IDocumentExternalResume } from '@/types/DocumentExternal';
import { Calendar, FileCheck, FileText, FileX } from 'lucide-react';

interface ExternalResumeCardsProps {
  resume: IDocumentExternalResume | null;
  isLoading: boolean;
}

export function ExternalResumeCards({ resume, isLoading }: ExternalResumeCardsProps) {
  if (!resume) {
    return null;
  }

  const cards = [
    {
      title: 'Total de Documentos',
      value: resume.totalDocuments,
      description: 'Documentos cadastrados',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Documentos Ativos',
      value: resume.totalActiveDocuments,
      description: 'Em vigor atualmente',
      icon: FileCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Sem Revisão Definida',
      value: resume.documentsWithoutRevision,
      description: 'Sem data de revisão',
      icon: FileX,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
    {
      title: 'Revisão em 30 Dias',
      value: resume.documentsDueForRevisionIn30Days,
      description: 'Necessitam revisão em breve',
      icon: Calendar,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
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
