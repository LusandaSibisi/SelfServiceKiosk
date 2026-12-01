import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwtToken'); 
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 1. Network Error (No internet, server down)
    if (!error.response) {
      error.friendlyMessage = "Network error. Please check your connection or try again later.";
      error.technicalDetails = error.message;
      return Promise.reject(error);
    }

    const { status, data } = error.response;
    const traceId = data?.traceId ? `(Ref: ${data.traceId})` : '';

    // 2. Handle specific Status Codes
    switch (status) {
      case 400:
        error.friendlyMessage = data?.message || data?.title || "Invalid request. Please check your details.";
        break;
      case 401:
        error.friendlyMessage = "Your session has expired. Please log in again.";
        // Auto-redirect to login if not already there
        if (!window.location.pathname.includes('/login')) {
          localStorage.removeItem('jwtToken');
          window.location.href = '/login';
        }
        break;
      case 403:
        error.friendlyMessage = "Access denied. You do not have permission to do this.";
        break;
      case 404:
        error.friendlyMessage = "The requested item or page could not be found.";
        break;
      case 409:
        error.friendlyMessage = data?.message || "Conflict. The item might be out of stock or already exists.";
        break;
      case 500:
        error.friendlyMessage = `Server error. Our team has been notified. ${traceId}`;
        break;
      default:
        error.friendlyMessage = "An unexpected error occurred. Please try again.";
    }

    // Attach technical details for the "Show Details" toggle
    error.technicalDetails = `Status ${status}: ${data?.message || data?.title || error.message}`;
    
    return Promise.reject(error);
  }
);

export default apiClient;