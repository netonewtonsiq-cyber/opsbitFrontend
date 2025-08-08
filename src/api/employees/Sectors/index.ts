import { API } from '@/api/index';
import { ISector } from '@/types/Sector';

const get = (query: object) => API.get('/sectors', { params: query });

const create = (data: ISector) => API.post('/sectors', data);

const update = (id: string, data: ISector) => API.put(`/sectors/${id}`, data);

const remove = (id: string) => API.delete(`/sectors/${id}`);

const SectorsAPI = {
  create,
  get,
  update,
  remove,
};

export default SectorsAPI;
