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

const getBestInsurances = async () => API.get<{ data: IBestInsurancesGroup[] }>('/insurances/best-insurances');

const InsurancesAPI = {
  get,
  instrumentDates,
  getBestInsurances,
};

export default InsurancesAPI;
