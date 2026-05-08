import axios from 'axios';

const api = axios.create({
  baseURL: 'http://gmo021.cansportsvg.com/api/',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const globalUserApi = {
  login: (params: any) => api.post('global-user/login', params),
};

export const vgPreApi = {
  getAllDataTblLogs: () => api.get('vg-pre/getAllDataTblLogs'),
};

export default api;
