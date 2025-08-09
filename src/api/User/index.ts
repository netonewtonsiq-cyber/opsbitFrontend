import { API } from '@/api/index';

const logout = () => API.post('/user/logout');

const get = async () => API.get('/user');

export interface UpdateUserRequest {
  _id: string;
  name?: string;
  email?: string;
  password?: string;
  avatar?: string;
  companyId?: string;
}

const update = async (data: UpdateUserRequest) => API.put('/user', data);

const deleteAccount = async () => API.delete('/user');

const firstAccess = async () => API.post('/user/first-access');

const UserAPI = {
  logout,
  get,
  update,
  deleteAccount,
  firstAccess,
};

export default UserAPI;
