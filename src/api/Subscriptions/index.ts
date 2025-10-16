import { API } from '@/api/index';

const create = async (data: { planId: string; couponId?: string }) => API.post('/subscriptions', data);

const checkInvoiceStatus = async (invoiceId: string) => API.get(`/subscriptions/invoice/${invoiceId}/status`);

const getActivePendingInvoice = async () => API.get('/subscriptions/invoice/active-pending');

const SubscriptionsAPI = {
  create,
  checkInvoiceStatus,
  getActivePendingInvoice,
};

export default SubscriptionsAPI;
