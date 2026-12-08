import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'An unexpected server error occurred',
      status: error.response?.status,
      data: error.response?.data
    };
    return Promise.reject(customError);
  }
);

// Dashboard APIs
export const fetchDashboardStats = () => api.get('/dashboard/stats');

// Inventory APIs
export const fetchInventory = (params) => api.get('/inventory', { params });
export const fetchInventoryItem = (id) => api.get(`/inventory/${id}`);
export const createInventoryItem = (data) => api.post('/inventory', data);
export const updateInventoryItem = (id, data) => api.put(`/inventory/${id}`, data);
export const deleteInventoryItem = (id) => api.delete(`/inventory/${id}`);

// Category APIs
export const fetchCategories = () => api.get('/categories');
export const fetchCategory = (id) => api.get(`/categories/${id}`);
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

// Stock Movement APIs
export const executeStockIn = (data) => api.post('/stock/in', data);
export const executeStockOut = (data) => api.post('/stock/out', data);
export const fetchTransactions = (params) => api.get('/stock/transactions', { params });

export default api;

