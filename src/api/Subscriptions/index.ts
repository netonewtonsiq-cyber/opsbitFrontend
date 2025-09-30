import { API } from '@/api/index';

const create = async (data: { planId: string; couponId?: string }) => API.post('/subscriptions', data);

const checkInvoiceStatus = async (invoiceId: string) => API.get(`/subscriptions/invoice/${invoiceId}/status`);

const SubscriptionsAPI = {
  create,
  checkInvoiceStatus,
};

export default SubscriptionsAPI;
