export interface IUser {
  _id?: string;
  companyId?: string;
  companyUnityId?: string;
  name?: string;
  email?: string;
  password?: string;
  type?: string;
  avatar?: string;
  isActive?: boolean;
  lastAccess?: Date;
  recoveryCode?: {
    code?: string;
    expiresAt?: Date;
  };
  '2fa'?: {
    code?: string;
    expiresAt?: Date;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export const UserTypesEnum = {
  USER: 'USER',
  CONSULTANT: 'CONSULTANT',
  COMPANY_ADMIN: 'COMPANY_ADMIN',
  ADMIN: 'ADMIN',
};
