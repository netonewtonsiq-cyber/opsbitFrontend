import { API } from '@/api/index';
import { IBestInsurancesGroup } from '@/types/Insurances';

const get = async (query: {
  search?: string;
  page?: number;
  source?: string;
  instrumentDate?: string;
  dateFrom?: string;
  dateTo?: string;
  dateField?: string;
}) => API.get('/insurances', { params: query });

interface InstrumentDatesQuery {
  instrument?: string;
  source?: string;
  dateFrom?: string;
  dateTo?: string;
  dateField?: string;
}

const instrumentDates = async (query: InstrumentDatesQuery) =>
  API.get('/insurances/instrument-dates', { params: query });

const getBestInsurances = async (query?: {
  protectionPercent?: number;
  totalGuarantees?: number;
  ordersCount?: number;
  priceIntervalUsd?: number;
  initialPriceUsd?: number;
  orderPrice?: number;
  mode?: 'alavancagem' | 'ordens';
  orders?: Array<{
    amountUsd: number;
    priceUsd: number;
  }>;
  userIntegrationId?: string;
}) =>
  API.post<{ data: IBestInsurancesGroup[]; settlementPriceUsd?: number; medianPrice?: number; totalAmount?: number }>(
    '/insurances/best-insurances',
    query,
  );

const InsurancesAPI = {
  get,
  instrumentDates,
  getBestInsurances,
};

export default InsurancesAPI;
