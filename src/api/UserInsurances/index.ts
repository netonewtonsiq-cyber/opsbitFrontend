import { API } from '@/api/index';
import { ModeEnum } from '@/app/seguros/components/SeguroTab/components/ConfigurationsForm';
import { IInsurance } from '@/types/Insurances';
import { IUserInsurances } from '@/types/UserInsurances';

const get = async () => API.get('/user-insurances');

const sell = async (payload: Partial<IUserInsurances>) => API.post('/user-insurances/sell', payload);

const buy = async (
  payload: Partial<IInsurance> & {
    protectionPercent: number;
    userIntegrationId?: string;
    contractsToBuy?: number;
    selectedInsuranceId?: string;
    analysisInfos: {
      totalGuarantees: number;
      settlementPriceUsd: number;
      mode: ModeEnum;
    }
  },
) => API.post('/user-insurances/buy', payload);

const UserInsurancesAPI = {
  get,
  sell,
  buy,
};

export default UserInsurancesAPI;
