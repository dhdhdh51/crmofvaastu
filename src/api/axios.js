import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT token if stored
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vastu_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Catch 401 and trigger logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('Session expired or unauthorized. Logging out. status 401');
      localStorage.removeItem('vastu_token');
      localStorage.removeItem('vastu_user');
      // Trigger a window event to notify AuthContext immediately
      window.dispatchEvent(new Event('vastu_unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
