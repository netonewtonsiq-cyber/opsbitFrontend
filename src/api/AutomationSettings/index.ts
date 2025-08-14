import { API } from '@/api/index';
import { IAutomationSettings } from '@/types/AutomationSettings';

const get = async () => API.get('/automation-settings');

const enableOrDisable = async (data: Partial<IAutomationSettings>) =>
  API.put('/automation-settings/enable-or-disable', data);

const updateMarginProtection = async (data: Partial<IAutomationSettings>) =>
  API.put('/automation-settings/margin-protection', data);

const updatePriceAlert = async (data: Partial<IAutomationSettings>) =>
  API.put('/automation-settings/price-alert', data);

const updateTakeProfit = async (data: Partial<IAutomationSettings>) =>
  API.put('/automation-settings/take-profit', data);

const updateStopGain = async (data: Partial<IAutomationSettings>) => API.put('/automation-settings/stop-gain', data);

const updateEntranceAutomation = async (data: Partial<IAutomationSettings>) =>
  API.put('/automation-settings/entrance-automation', data);

const refreshBalance = async () => API.get('/automation-settings/refresh-balance');

const AutomationSettingsAPI = {
  get,
  enableOrDisable,
  updateMarginProtection,
  updatePriceAlert,
  updateTakeProfit,
  updateStopGain,
  updateEntranceAutomation,
  refreshBalance,
};

export default AutomationSettingsAPI;
