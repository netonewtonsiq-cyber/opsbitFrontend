import { API } from '@/api/index';

const check = async (data: { coupon: string }) => API.post('/coupons', data);

const CouponsAPI = {
  check,
};

export default CouponsAPI;
