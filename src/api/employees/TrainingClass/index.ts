import { API } from '@/api/index';
import { ITrainingClass } from '@/types/TrainingClass';

const get = (query: object) => API.get('/training-classes', { params: query });

const create = (data: ITrainingClass) => API.post('/training-classes', data);

const update = (id: string, data: ITrainingClass) => API.put(`/training-classes/${id}`, data);

const remove = (id: string) => API.delete(`/training-classes/${id}`);

const TrainingClassAPI = {
  create,
  get,
  update,
  remove,
};

export default TrainingClassAPI;
