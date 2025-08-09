import { API } from '@/api/index';
import { IUserIntegrations } from '@/types/UserIntegrations';

const get = async () => API.get('/user-integrations');

const create = async (data: IUserIntegrations) => API.post('/user-integrations', data);

const update = async (id: string, data: IUserIntegrations) => API.put(`/user-integrations/${id}`, data);

const remove = async (id: string) => API.delete(`/user-integrations/${id}`);

const UserIntegrationsAPI = {
  get,
  create,
  update,
  remove,
};

export default UserIntegrationsAPI;
