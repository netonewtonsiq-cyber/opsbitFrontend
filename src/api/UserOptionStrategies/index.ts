import { API } from '@/api/index';
import { IResultsResponse } from '@/types/Results';
import { IUserOptionStrategies } from '@/types/UserOptionStrategies';

const get = async (queryParams: string = '') => API.get(`/user-option-strategies${queryParams}`);

const getById = async (id: string) => API.get(`/user-option-strategies/${id}/details`);

const create = async (data: IUserOptionStrategies) => API.post('/user-option-strategies', data);

const update = async (id: string, data: IUserOptionStrategies) => API.put(`/user-option-strategies/${id}`, data);

const remove = async (id: string) => API.delete(`/user-option-strategies/${id}`);

const getOptionsByStrategyType = async (payload: {
  optionStrategyTypeId: string;
  source?: string;
  optionStrategyData: object;
  userIntegrationId?: string;
}) => API.post('/user-option-strategies/options-by-strategy-type', payload);

const roll = async (id: string) => API.post(`/user-option-strategies/${id}/roll`);

const getRollingEstimate = async (id: string) => API.get(`/user-option-strategies/${id}/rolling-estimate`);

const unmount = async (id: string) => API.post(`/user-option-strategies/${id}/unmount`);

const updateRollingConfig = async (id: string, rollingConfig: object) =>
  API.put(`/user-option-strategies/${id}/rolling-config`, rollingConfig);

const updateDifferentStrikeConfig = async (id: string, differentStrikeConfig: object) =>
  API.put(`/user-option-strategies/${id}/different-strike-config`, differentStrikeConfig);

const getResults = async (): Promise<IResultsResponse> => API.get('/user-option-strategies/results');

const UserOptionStrategiesAPI = {
  get,
  getById,
  create,
  update,
  remove,
  getOptionsByStrategyType,
  roll,
  getRollingEstimate,
  unmount,
  updateRollingConfig,
  updateDifferentStrikeConfig,
  getResults,
};

export default UserOptionStrategiesAPI;
