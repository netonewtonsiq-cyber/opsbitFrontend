export interface IDocumentExternal {
  _id?: string;
  companyId: string;
  companyUnityId?: string[];
  createdBy: string;
  title: string;
  regulatoryBody?: string;
  category?: string;
  publicationDate?: Date;
  nextRevision?: Date;
  file?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum IDocumentExternalCategory {
  LEI = 'LEI',
  DECRETO = 'DECRETO',
  NORMA = 'NORMA',
  RESOLUCAO = 'RESOLUCAO',
  NORMATIVA = 'NORMATIVA',
  OTHER = 'OTHER',
}

export interface IDocumentExternalResume {
  totalDocuments: number;
  totalActiveDocuments: number;
  documentsWithoutRevision: number;
  documentsDueForRevisionIn30Days: number;
}
