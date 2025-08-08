import { API, API_FILES } from '@/api/index';
import { IDocumentLicense } from '@/types/DocumentLicense';

const get = (query: object) => API.get('/documents/licenses', { params: query });

const create = (data: IDocumentLicense) => API.post('/documents/licenses', data);

const createWithFile = (formData: FormData) => API_FILES.post('/documents/licenses', formData);

const update = (id: string, data: IDocumentLicense) => API.put(`/documents/licenses/${id}`, data);

const updateWithFile = (id: string, formData: FormData) => API_FILES.put(`/documents/licenses/${id}`, formData);

const remove = (id: string) => API.delete(`/documents/licenses/${id}`);

const resume = () => API.get(`/documents/licenses/resume`);

const DocumentLicenseAPI = {
  create,
  createWithFile,
  get,
  update,
  updateWithFile,
  remove,
  resume,
};

export default DocumentLicenseAPI;
