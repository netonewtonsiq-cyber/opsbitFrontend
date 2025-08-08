import { API, API_FILES } from '@/api/index';
import { IDocumentRegister } from '@/types/DocumentRegister';

const get = (query: object) => API.get('/documents/registers', { params: query });

const create = (data: IDocumentRegister) => API.post('/documents/registers', data);

const createWithFile = (formData: FormData) => API_FILES.post('/documents/registers', formData);

const update = (id: string, data: IDocumentRegister) => API.put(`/documents/registers/${id}`, data);

const updateWithFile = (id: string, formData: FormData) => API_FILES.put(`/documents/registers/${id}`, formData);

const remove = (id: string) => API.delete(`/documents/registers/${id}`);

const resume = () => API.get(`/documents/registers/resume`);

const DocumenRegisterAPI = {
  create,
  createWithFile,
  get,
  update,
  updateWithFile,
  remove,
  resume,
};

export default DocumenRegisterAPI;
