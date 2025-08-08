import { API } from '@/api/index';
import { ICompany } from '@/types/Company';

const get = (query: object) => API.get('/admin/companies', { params: query });

const create = (data: ICompany) => API.post('/admin/companies', data);

const update = (id: string, data: ICompany) => API.put(`/admin/companies/${id}`, data);

const remove = (id: string) => API.delete(`/admin/companies/${id}`);

const CompaniesAPI = {
  create,
  get,
  update,
  remove,
};

export default CompaniesAPI;
