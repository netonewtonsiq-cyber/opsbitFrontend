import { API } from '@/api/index';

const get = async () => API.get('/plans');

const PlansAPI = {
  get,
};

export default PlansAPI;
