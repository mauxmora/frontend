import axios from 'axios';

// A single axios instance that always sends the Clerk JWT.
// Usage: import api from '@/lib/api'; then api.get('/vehicle')
let getTokenFn = null;

export function setClerkTokenGetter(fn) {
    getTokenFn = fn;
}

const api = axios.create({
    baseURL: 'http://localhost:3000',
});

api.interceptors.request.use(async (config) => {
    if (getTokenFn) {
        const token = await getTokenFn();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

export default api;
