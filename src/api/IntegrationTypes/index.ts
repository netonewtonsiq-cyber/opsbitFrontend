import { API } from '@/api/index';

const get = async () => API.get('/integration-types');

const IntegrationTypesAPI = {
  get,
};

export default IntegrationTypesAPI;
