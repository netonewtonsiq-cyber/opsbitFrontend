'use client';

/**
 * InternalResumeCards Component
 *
 * Expected payload structure:
 * {
 *   "totalDocumentInternals": number,
 *   "totalActiveDocumentInternals": number,
 *   "recentDocumentInternals": number,
 *   "typeStats": {
 *     "PROCEDIMENTO": number,
 *     "POLITICA": number,
 *     // ... other DocumentInternalTypeEnum values
 *   },
 *   "approvalStatusStats": {
 *     "EM_PROGRESSO": number,
 *     "APROVADO": number,
 *     // ... other DocumentInternalApprovalStatusEnum values
 *   }
 * }
 */

import { ResumeCard } from '@/components/cards/resume-card';
import {
  DocumentInternalApprovalStatusEnum,
  DocumentInternalTypeEnum,
  IInternalDocumentResume,
} from '@/types/DocumentInternal';
import { Clock, FileCheck, FileText, Settings, Users } from 'lucide-react';

interface InternalResumeCardsProps {
  resume: IInternalDocumentResume | null;
  isLoading: boolean;
}

export function InternalResumeCards({ resume, isLoading }: InternalResumeCardsProps) {
  if (!resume) {
    return null;
  }

  // Helper function to get type label
  const getTypeLabel = (type: DocumentInternalTypeEnum) => {
    switch (type) {
      case DocumentInternalTypeEnum.POLITICA:
        return 'Políticas';
      case DocumentInternalTypeEnum.PROCEDIMENTO:
        return 'Procedimentos';
      case DocumentInternalTypeEnum.INSTRUCAO_DE_TRABALHO:
        return 'Instruções de Trabalho';
      case DocumentInternalTypeEnum.OUTRO:
        return 'Outros';
      default:
        return type;
    }
  };

  // Helper function to get approval status label
  const getApprovalStatusLabel = (status: DocumentInternalApprovalStatusEnum) => {
    switch (status) {
      case DocumentInternalApprovalStatusEnum.APROVADO:
        return 'Aprovados';
      case DocumentInternalApprovalStatusEnum.REJEITADO:
        return 'Rejeitados';
      case DocumentInternalApprovalStatusEnum.EM_REVISAO:
        return 'Em Revisão';
      case DocumentInternalApprovalStatusEnum.EM_PROGRESSO:
        return 'Em Progresso';
      case DocumentInternalApprovalStatusEnum.OBSOLETO:
        return 'Obsoletos';
      default:
        return status;
    }
  };

  // Get the most common type for display
  const getMostCommonType = () => {
    if (!resume.typeStats) return null;
    const entries = Object.entries(resume.typeStats);
    if (entries.length === 0) return null;
    const sorted = entries.sort(([, a], [, b]) => b - a);
    return { type: sorted[0][0] as DocumentInternalTypeEnum, count: sorted[0][1] };
  };

  // Get the most common approval status for display
  const getMostCommonStatus = () => {
    if (!resume.approvalStatusStats) return null;
    const entries = Object.entries(resume.approvalStatusStats);
    if (entries.length === 0) return null;
    const sorted = entries.sort(([, a], [, b]) => b - a);
    return { status: sorted[0][0] as DocumentInternalApprovalStatusEnum, count: sorted[0][1] };
  };

  const mostCommonType = getMostCommonType();
  const mostCommonStatus = getMostCommonStatus();

  const cards = [
    {
      title: 'Total de Documentos',
      value: resume.totalDocumentInternals.toString(),
      description: 'Documentos internos',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Documentos Ativos',
      value: resume.totalActiveDocumentInternals.toString(),
      description: 'Em vigor atualmente',
      icon: FileCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Documentos Recentes',
      value: resume.recentDocumentInternals.toString(),
      description: 'Criados recentemente',
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    ...(mostCommonType
      ? [
          {
            title: 'Tipo Mais Comum',
            value: mostCommonType.count.toString(),
            description: getTypeLabel(mostCommonType.type),
            icon: Settings,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
          },
        ]
      : []),
    ...(mostCommonStatus
      ? [
          {
            title: 'Status Mais Comum',
            value: mostCommonStatus.count.toString(),
            description: getApprovalStatusLabel(mostCommonStatus.status),
            icon: Users,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50',
          },
        ]
      : []),
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
      {cards.map((card) => {
        return <ResumeCard key={card.title} card={card} isLoading={isLoading} />;
      })}
    </div>
  );
}
