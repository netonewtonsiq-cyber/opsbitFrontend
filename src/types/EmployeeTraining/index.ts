export interface IEmployeeTraining {
  _id?: string;
  employeeId?: string;
  trainingClassId?: string;
  type?: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  expirationDate?: Date;
  instructor?: string;
  status?: string;
  location?: string;
  certificateId?: string;
  notes?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const EmployeeTrainingStatusEnum = {
  CONCLUIDO: 'CONCLUIDO',
  VENCENDO: 'VENCENDO',
  PENDENTE: 'PENDENTE',
  AGENDADO: 'AGENDADO',
};
