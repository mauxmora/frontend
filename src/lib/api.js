import axios from 'axios';

// A single axios instance that always sends the Clerk JWT.
// Usage: import api from '@/lib/api'; then api.get('/vehicle')
let getTokenFn = null;
let getOrgFn = null;

export function setClerkTokenGetter(fn) {
    getTokenFn = fn;
}

export function setClerkOrgGetter(fn) {
    getOrgFn = fn;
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
    if (getOrgFn) {
        const orgId = getOrgFn();
        if (orgId) {
            config.headers['x-tenant-id'] = orgId;
        }
    }
    return config;
});

export default api;
