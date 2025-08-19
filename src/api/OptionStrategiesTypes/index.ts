import { API } from '@/api/index';

const get = async () => API.get('/option-strategies-types');

const OptionStrategiesTypesAPI = {
  get,
};

export default OptionStrategiesTypesAPI;
