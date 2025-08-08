import { API } from '@/api/index';
import { IFunction } from '@/types/Function';

const get = (query: object) => API.get('/functions', { params: query });

const create = (data: IFunction) => API.post('/functions', data);

const update = (id: string, data: IFunction) => API.put(`/functions/${id}`, data);

const remove = (id: string) => API.delete(`/functions/${id}`);

const FunctionsAPI = {
  create,
  get,
  update,
  remove,
};

export default FunctionsAPI;
