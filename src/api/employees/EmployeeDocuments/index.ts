import { API } from '@/api/index';
import { IEmployeeDocument } from '@/types/EmployeeDocument';

const get = (query: object) => API.get('/employee-documents', { params: query });

const create = (data: IEmployeeDocument) => API.post('/employee-documents', data);

const update = (id: string, data: IEmployeeDocument) => API.put(`/employee-documents/${id}`, data);

const remove = (id: string) => API.delete(`/employee-documents/${id}`);

const EmployeeDocumentsAPI = {
  create,
  get,
  update,
  remove,
};

export default EmployeeDocumentsAPI;
