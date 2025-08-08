import { API } from '@/api/index';
import { IEmployeeDocument } from '@/types/EmployeeDocument';

const get = (query: object) => API.get('/employee-feedbacks', { params: query });

const create = (data: IEmployeeDocument) => API.post('/employee-feedbacks', data);

const update = (id: string, data: IEmployeeDocument) => API.put(`/employee-feedbacks/${id}`, data);

const remove = (id: string) => API.delete(`/employee-feedbacks/${id}`);

const EmployeeFeedbacksAPI = {
  create,
  get,
  update,
  remove,
};

export default EmployeeFeedbacksAPI;
