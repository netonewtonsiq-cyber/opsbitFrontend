import { IUser } from '../User';

export interface IDocumentLicense {
  _id?: string;
  companyId: string;
  companyUnityId?: string;
  createdBy: string;
  title: string;
  registrationNumber?: string;
  issuer?: string | IUser;
  issuingBody?: string;
  responsibleUserId?: string; // New field for user selection
  expirationDate?: Date;
  file?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LicenseResume {
  totalLicenses: number;
  totalActiveLicenses: number;
  licensesWithoutExpires: number;
  expiredLicenses: number;
  licensesExpiringIn30Days: number;
}
