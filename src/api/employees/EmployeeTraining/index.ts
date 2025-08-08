import { API } from '@/api/index';
import { IEmployeeDocument } from '@/types/EmployeeDocument';

const get = (query: object) => API.get('/employee-training', { params: query });

const getRecommendations = (id: string) => API.get(`/employee-training/recommendations/${id}`);

const create = (data: IEmployeeDocument) => API.post('/employee-training', data);

const update = (id: string, data: IEmployeeDocument) => API.put(`/employee-training/${id}`, data);

const remove = (id: string) => API.delete(`/employee-training/${id}`);

const EmployeeTrainingAPI = {
  create,
  get,
  getRecommendations,
  update,
  remove,
};

export default EmployeeTrainingAPI;
