import { API } from '@/api/index';
import { ICompanyUnity } from '@/types/CompanyUnity';

const get = (query: object) => API.get('/admin/companies-unities', { params: query });

const create = (data: ICompanyUnity) => API.post('/admin/companies-unities', data);

const update = (id: string, data: ICompanyUnity) => API.put(`/admin/companies-unities/${id}`, data);

const remove = (id: string) => API.delete(`/admin/companies-unities/${id}`);

const CompaniesUnitiesAPI = {
  create,
  get,
  update,
  remove,
};

export default CompaniesUnitiesAPI;
