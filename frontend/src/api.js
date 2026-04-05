import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// API Methods
export const api = {
  // Auth endpoints
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => apiClient.post(`/auth/reset-password/${token}`, { password }),

  // Challans
  getChallans: () => apiClient.get('/challans'),
  getChallan: (id) => apiClient.get(`/challans/${id}`),
  createChallan: (data) => apiClient.post('/challans', data),
  updateChallan: (id, data) => apiClient.put(`/challans/${id}`, data),
  deleteChallan: (id) => apiClient.delete(`/challans/${id}`),
  recordPayment: (id, data) => apiClient.post(`/challans/${id}/payment`, data),

  // Employees
  getEmployees: () => apiClient.get('/employees'),
  getEmployee: (id) => apiClient.get(`/employees/${id}`),
  createEmployee: (data) => apiClient.post('/employees', data),
  updateEmployee: (id, data) => apiClient.put(`/employees/${id}`, data),
  deleteEmployee: (id) => apiClient.delete(`/employees/${id}`),
  getEmployeeWork: (id) => apiClient.get(`/employees/${id}/work`),
  addEmployeeWork: (id, data) => apiClient.post(`/employees/${id}/work`, data),
  updateEmployeeWork: (empId, workId, data) => apiClient.put(`/employees/${empId}/work/${workId}`, data),
  deleteEmployeeWork: (empId, workId) => apiClient.delete(`/employees/${empId}/work/${workId}`),
  getSalarySummary: (id) => apiClient.get(`/employees/${id}/salary-summary`),

  // Contacts
  getContacts: (type) => apiClient.get('/contacts', { params: { type } }),
  getContact: (id) => apiClient.get(`/contacts/${id}`),
  createContact: (data) => apiClient.post('/contacts', data),
  updateContact: (id, data) => apiClient.put(`/contacts/${id}`, data),
  deleteContact: (id) => apiClient.delete(`/contacts/${id}`),

  // Purchases
  getPurchases: (status) => apiClient.get('/purchases', { params: { paymentStatus: status } }),
  getPurchase: (id) => apiClient.get(`/purchases/${id}`),
  createPurchase: (formData) => apiClient.post('/purchases', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updatePurchase: (id, data) => apiClient.put(`/purchases/${id}`, data),
  deletePurchase: (id) => apiClient.delete(`/purchases/${id}`),

  // Dashboard
  getDashboardStats: () => apiClient.get('/dashboard'),
};

export default api;
