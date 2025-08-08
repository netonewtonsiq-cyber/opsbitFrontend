import { API } from '@/api/index';
import { IEmployee } from '@/types/Employee';

const get = (query: object) => API.get('/employees', { params: query });

const create = (data: IEmployee) => API.post('/employees', data);

const update = (id: string, data: IEmployee) => API.put(`/employees/${id}`, data);

const remove = (id: string) => API.delete(`/employees/${id}`);

const EmployeeAPI = {
  create,
  get,
  update,
  remove,
};

export default EmployeeAPI;
