export interface IFunction {
  _id?: string;
  companyId?: string;
  companyUnityId?: string;
  sectorId?: string;
  name?: string;
  description?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  competencies?: string[];
  requiredTraining?: string[];
  feedbacks?: {
    name: string;
    description: string;
    criterias: { name: string; description: string; weight: number }[];
  }[];
}
