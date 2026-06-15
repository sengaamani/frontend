import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});


API.interceptors.request.use(config => {
  const token = localStorage.getItem('medcore_token');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});


API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('medcore_token');
      localStorage.removeItem('medcore_user');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

export default API;