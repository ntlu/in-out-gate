import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: 'http://gmo021.cansportsvg.com/api/',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the current language
api.interceptors.request.use((config) => {
  const locale = Cookies.get('NEXT_LOCALE') || 'vi';
  config.headers['Accept-Language'] = locale;
  return config;
});

export const globalUserApi = {
  login: (params: any) => api.post('global-user/login', params),
};

export const vgPreApi = {
  getAllDataTblLogs: () => api.get('vg-pre/getAllDataTblLogs'),
};

export default api;
