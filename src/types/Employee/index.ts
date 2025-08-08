import { ICompany } from '../Company';
import { ICompanyUnity } from '../CompanyUnity';
import { IFunction } from '../Function';
import { ISector } from '../Sector';
import { IUser } from '../User';

export interface IEmployee {
  _id?: string;
  companyId?: string | ICompany;
  companyUnityId?: string | ICompanyUnity;
  userId?: string | IUser;
  personalData?: {
    name?: string;
    cpf?: string;
    rg?: string;
    cnh?: string;
    birthDate?: Date;
    address?: {
      zipCode?: string;
      street?: string;
      number?: string;
      neighborhood?: string;
      complement?: string;
    };
    phone?: string;
    email?: string;
  };
  employeeData?: {
    sectorId?: string | ISector;
    functionId?: string | IFunction;
    admissionDate?: Date;
    departureDate?: Date;
    corporateEmail?: string;
    corporatePhone?: string;
    status?: EmployeeStatus;
  };
  curriculum?: {
    schooling?: {
      type?: EmployeeSchooling;
      course?: string;
      institution?: string;
      completionDate?: Date;
      file?: string;
    };
    professionalExperience?: [
      {
        company?: string;
        position?: string;
        startDate?: Date;
        endDate?: Date;
        description?: string;
        file?: string;
      },
    ];
    professionalSkills?: [
      {
        name?: string;
        description?: string;
        level?: EmployeeSkillLevel;
        yearsOfExperience?: number;
        file?: string;
      },
    ];
    otherFiles?: string[];
  };
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const EmployeeStatusEnum = {
  ATIVO: 'ATIVO',
  FERIAS: 'FERIAS',
  AFASTADO: 'AFASTADO',
  DEMITIDO: 'DEMITIDO',
  INATIVO: 'INATIVO',
} as const;

export const EmployeeSchoolingEnum = {
  NAO_INFORMADO: 'NAO_INFORMADO',
  ANALFABETO: 'ANALFABETO',
  ENSINO_FUNDAMENTAL: 'ENSINO_FUNDAMENTAL',
  ENSINO_MEDIO: 'ENSINO_MEDIO',
  ENSINO_SUPERIOR: 'ENSINO_SUPERIOR',
  POS_GRADUACAO: 'POS_GRADUACAO',
  MESTRADO: 'MESTRADO',
  DOUTORADO: 'DOUTORADO',
} as const;

export const EmployeeSkillLevelEnum = {
  BASICO: 'BASICO',
  INTERMEDIARIO: 'INTERMEDIARIO',
  AVANCADO: 'AVANCADO',
  ESPECIALISTA: 'ESPECIALISTA',
} as const;

// Type aliases for better type safety
export type EmployeeStatus = (typeof EmployeeStatusEnum)[keyof typeof EmployeeStatusEnum];
export type EmployeeSchooling = (typeof EmployeeSchoolingEnum)[keyof typeof EmployeeSchoolingEnum];
export type EmployeeSkillLevel = (typeof EmployeeSkillLevelEnum)[keyof typeof EmployeeSkillLevelEnum];
