import { API, API_FILES } from '@/api/index';
import { IDocumentInternal } from '@/types/DocumentInternal';

const get = (query: object) => API.get('/documents/internals', { params: query });

const create = (data: IDocumentInternal) => API.post('/documents/internals', data);

const createWithFile = (formData: FormData) => API_FILES.post('/documents/internals', formData);

const update = (id: string, data: IDocumentInternal) => API.put(`/documents/internals/${id}`, data);

const updateWithFile = (id: string, formData: FormData) => API_FILES.put(`/documents/internals/${id}`, formData);

const remove = (id: string) => API.delete(`/documents/internals/${id}`);

const resume = () => API.get(`/documents/internals/resume`);

const approve = (id: string, data: { comment?: string }) => API.post(`/documents/internals/${id}/approve`, data);

const reject = (id: string, data: { comment?: string }) => API.post(`/documents/internals/${id}/reject`, data);

const newVersion = (id: string) => API.post(`/documents/internals/${id}/new-version`);

const DocumentInternalAPI = {
  create,
  createWithFile,
  get,
  update,
  updateWithFile,
  remove,
  resume,
  approve,
  reject,
  newVersion,
};

export default DocumentInternalAPI;
