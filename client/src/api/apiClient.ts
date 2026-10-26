import axios from 'axios';

// 1. Create the Axios instance using the URL from our .env file
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. Request Interceptor: The "VIP Pass Attacher"
apiClient.interceptors.request.use(
  (config) => {
    // Look for the token in the browser's storage
    const token = localStorage.getItem('jwtToken'); 
    if (token) {
      // If we have a token, attach it to the headers
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 3. Response Interceptor: The "Error Handler"
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Check if the request specifically asked to skip the auto-redirect
      const skipRedirect = error.config?.headers?.['X-Skip-Auth-Redirect'];

      // 401: Token is invalid or expired
      if (error.response.status === 401 && !skipRedirect) {
        localStorage.removeItem('jwtToken'); 
        window.location.href = '/login'; 
      }
      // 403: Forbidden
      else if (error.response.status === 403 && !skipRedirect) {
        alert("Access Denied: You do not have permission to view this.");
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;