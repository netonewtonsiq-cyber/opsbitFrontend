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

const myCompanies = async () => API.get('/user/my-companies');

const updateCompany = async (companyId: string) => API.put('/user/company', { companyId });

const UserAPI = {
  logout,
  get,
  update,
  myCompanies,
  updateCompany,
};

export default UserAPI;
