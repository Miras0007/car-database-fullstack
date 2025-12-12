import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:9999',
});

// каждый запрос будет, если есть токен, добавлять Authorization
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;