import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) { config.headers.Authorization = `Bearer ${token}`; }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401 && !err.config.url?.includes('/auth/refresh') && !err.config.url?.includes('/auth/login')) {
      try {
        const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
        if (data.success) {
          localStorage.setItem('accessToken', data.data.accessToken);
          err.config.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return api(err.config);
        }
      } catch { localStorage.removeItem('accessToken'); window.location.href = '/login'; }
    }
    return Promise.reject(err);
  }
);

export default api;
