import { IUser } from '../User';

export interface IDocumentInternalApproval {
  approver: string | IUser;
  approvedBy?: string | IUser;
  approvedAt: Date;
  comment?: string;
  status: DocumentInternalApprovalStatusEnum;
}

export interface IDocumentInternal {
  _id?: string;
  companyId: string;
  createdBy: string;
  code: string;
  revision: string;
  type: DocumentInternalTypeEnum;
  title: string;
  author: string | IUser;
  approval: IDocumentInternalApproval;
  content: string;
  distributionList: string[];
  parentId?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum DocumentInternalTypeEnum {
  POLITICA = 'POLITICA',
  PROCEDIMENTO = 'PROCEDIMENTO',
  INSTRUCAO_DE_TRABALHO = 'INSTRUCAO_DE_TRABALHO',
  OUTRO = 'OUTRO',
}

export enum DocumentInternalApprovalStatusEnum {
  APROVADO = 'APROVADO',
  REJEITADO = 'REJEITADO',
  EM_REVISAO = 'EM_REVISAO',
  EM_PROGRESSO = 'EM_PROGRESSO',
  OBSOLETO = 'OBSOLETO',
}

export interface IInternalDocumentResume {
  totalDocumentInternals: number;
  totalActiveDocumentInternals: number;
  recentDocumentInternals: number;
  typeStats: {
    [key in DocumentInternalTypeEnum]?: number;
  };
  approvalStatusStats: {
    [key in DocumentInternalApprovalStatusEnum]?: number;
  };
}
