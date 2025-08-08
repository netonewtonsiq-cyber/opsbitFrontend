export interface ICompany {
  _id?: string;
  cnpj?: string;
  socialName?: string;
  fantasyName?: string;
  billingEmail?: string;
  address?: {
    zipCode?: string;
    street?: string;
    number?: string;
    neighborhood?: string;
    complement?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
