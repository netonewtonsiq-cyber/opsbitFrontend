import { API } from '@/api/index';
import { IUser } from '@/types/User';

const get = (query: object) => API.get('/admin/users', { params: query });

const create = (data: IUser) => API.post('/admin/users', data);

const update = (id: string, data: IUser) => API.put(`/admin/users/${id}`, data);

const remove = (id: string) => API.delete(`/admin/users/${id}`);

const UsersAPI = {
  create,
  get,
  update,
  remove,
};

export default UsersAPI;
