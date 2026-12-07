import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to inject the token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add a response interceptor to handle token expiration
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // If 401, clear storage and maybe redirect (handled by AuthContext state change)
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // We could trigger a global event or valid logout here, 
            // but usually AuthContext handles the state if a protected route fails.
        }
        return Promise.reject(error);
    }
);

export default api;
