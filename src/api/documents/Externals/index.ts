import { API, API_FILES } from '@/api/index';
import { IDocumentExternal } from '@/types/DocumentExternal';

const get = (query: object) => API.get('/documents/externals', { params: query });

const create = (data: IDocumentExternal) => API.post('/documents/externals', data);

const createWithFile = (formData: FormData) => API_FILES.post('/documents/externals', formData);

const update = (id: string, data: IDocumentExternal) => API.put(`/documents/externals/${id}`, data);

const updateWithFile = (id: string, formData: FormData) => API_FILES.put(`/documents/externals/${id}`, formData);

const remove = (id: string) => API.delete(`/documents/externals/${id}`);

const resume = () => API.get(`/documents/externals/resume`);

const externalDocumentsAPI = {
  create,
  createWithFile,
  get,
  update,
  updateWithFile,
  remove,
  resume,
};

export default externalDocumentsAPI;
