export interface ITrainingClass {
  _id?: string;
  companyId?: string;
  name?: string;
  type?: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  instructor?: string;
  location?: string;
  maxParticipants?: number;
  currentParticipants?: number;
  status?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const TrainingClassStatusEnum = {
  AGENDADO: 'AGENDADO',
  EM_ANDAMENTO: 'EM_ANDAMENTO',
  CONCLUIDO: 'CONCLUIDO',
  CANCELADO: 'CANCELADO',
  ADIADO: 'ADIADO',
};
