export interface IDocumentRegister {
  _id?: string;
  companyId: string;
  createdBy: string;
  title: string;
  identifierCode: string;
  creationDate: Date;
  retentionPeriod: number;
  tags: string[];
  arrangementForm: DocumentRegisterArrangementFormEnum;
  file?: string;
  isArchived?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum DocumentRegisterArrangementFormEnum {
  ARQUIVO_FISICO = 'ARQUIVO_FISICO',
  ARQUIVO_DIGITAL = 'ARQUIVO_DIGITAL',
  ARQUIVO_FISICO_E_DIGITAL = 'ARQUIVO_FISICO_E_DIGITAL',
  ARMAZENAMENTO_EM_NUVEM = 'ARMAZENAMENTO_EM_NUVEM',
}

export interface IRegisterResume {
  totalDocumentRegisters: number;
  totalActiveDocumentRegisters: number;
  totalArchivedDocumentRegisters: number;
  expiredDocumentRegisters: number;
  recentDocumentRegisters: number;
  arrangementFormStats: {
    [key in DocumentRegisterArrangementFormEnum]?: number;
  };
}
