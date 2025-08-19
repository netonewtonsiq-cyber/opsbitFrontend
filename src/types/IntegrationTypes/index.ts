export interface IIntegrationTypes {
  _id?: string;
  name?: string;
  description?: string;
  slug?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const IntegrationTypesEnum = {
  LNMARKETS: 'LNMARKETS',
  DERIBIT: 'DERIBIT',
  BYBIT: 'BYBIT',
};
