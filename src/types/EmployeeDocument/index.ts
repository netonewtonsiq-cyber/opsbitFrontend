export interface IEmployeeDocument {
  _id?: string;
  employeeId: string;
  type: string;
  description: string;
  number: string;
  issueDate: Date;
  expirationDate: Date;
  file: string;
  responsible: string;
  notes: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const EmployeeDocumentTypeEnum = {
  CNH: 'CNH',
  RG: 'RG',
  CPF: 'CPF',
  ASO: 'ASO',
  MOPP: 'MOPP',
  NR_35: 'NR_35',
  CERTIFICADO: 'CERTIFICADO',
  PASSAPORTE: 'PASSAPORTE',
  OUTRO: 'OUTRO',
};

export const EmployeeDocumentDescriptionEnum = {
  ESCOLARIDADE: 'ESCOLARIDADE',
  EXPERIENCIA: 'EXPERIENCIA',
  CONTRATO_DE_TRABALHO: 'CONTRATO_DE_TRABALHO',
  HISTORICO_DE_DIRECAO: 'HISTORICO_DE_DIRECAO',
  OUTRO: 'OUTRO',
};
