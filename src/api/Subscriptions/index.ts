import { API } from '@/api/index';

const create = async (data: { planId: string; couponId?: string }) => API.post('/subscriptions', data);

const SubscriptionsAPI = {
  create,
};

export default SubscriptionsAPI;
