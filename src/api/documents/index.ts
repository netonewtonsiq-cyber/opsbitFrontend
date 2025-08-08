import { API } from '@/api/index';

const getDashboardSummary = () => API.get('/documents/dashboard/summary');

const DocumentsAPI = {
  getDashboardSummary,
};

export default DocumentsAPI;
