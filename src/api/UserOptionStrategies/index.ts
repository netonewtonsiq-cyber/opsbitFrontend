import { API } from '@/api/index';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';

const get = async () => API.get('/user-option-strategies');

const getById = async (id: string) => API.get(`/user-option-strategies/${id}`);

const create = async (data: IUserOptionStrategies) => API.post('/user-option-strategies', data);

const update = async (id: string, data: IUserOptionStrategies) => API.put(`/user-option-strategies/${id}`, data);

const remove = async (id: string) => API.delete(`/user-option-strategies/${id}`);

const getOptionsByStrategyType = async (payload: {
  optionStrategyTypeId: string;
  source?: string;
  optionStrategyData: object;
  userIntegrationId?: string;
}) => API.post('/user-option-strategies/options-by-strategy-type', payload);

const UserOptionStrategiesAPI = {
  get,
  getById,
  create,
  update,
  remove,
  getOptionsByStrategyType,
};

export default UserOptionStrategiesAPI;
