import { API } from '@/api/index';

const get = async () => API.get('/bitcoin');

const BitcoinAPI = {
  get,
};

export default BitcoinAPI;
