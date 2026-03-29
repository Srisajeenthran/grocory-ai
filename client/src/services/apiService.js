import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = (token) => ({
  headers: { Authorization: `Bearer ${token}` }
});

export const loginUser = async (email, password) => {
  const response = await axios.post(`${API_URL}/auth/login`, { email, password });
  return response.data;
};

export const fetchUserProfile = async (token) => {
  const response = await axios.get(`${API_URL}/auth/me`, getHeaders(token));
  return response.data;
};

export const updateUserProfile = async (token, profileData) => {
  const response = await axios.put(`${API_URL}/auth/me`, profileData, getHeaders(token));
  return response.data;
};

export const fetchStaff = async (token) => {
  const response = await axios.get(`${API_URL}/auth/staff`, getHeaders(token));
  return response.data;
};

export const addStaffMember = async (token, staffData) => {
  const response = await axios.post(`${API_URL}/auth/staff`, staffData, getHeaders(token));
  return response.data;
};

export const updateStaffMember = async (token, id, staffData) => {
  const response = await axios.put(`${API_URL}/auth/staff/${id}`, staffData, getHeaders(token));
  return response.data;
};

export const deleteStaffMember = async (token, id) => {
  const response = await axios.delete(`${API_URL}/auth/staff/${id}`, getHeaders(token));
  return response.data;
};

export const fetchProducts = async (token) => {
  const response = await axios.get(`${API_URL}/products`, getHeaders(token));
  return response.data;
};

export const addProduct = async (token, productData) => {
  const response = await axios.post(`${API_URL}/products`, productData, getHeaders(token));
  return response.data;
};

export const updateProduct = async (token, id, productData) => {
  const response = await axios.put(`${API_URL}/products/${id}`, productData, getHeaders(token));
  return response.data;
};

export const deleteProduct = async (token, id) => {
  const response = await axios.delete(`${API_URL}/products/${id}`, getHeaders(token));
  return response.data;
};

export const createOrder = async (token, orderData) => {
  const response = await axios.post(`${API_URL}/orders`, orderData, getHeaders(token));
  return response.data;
};

export const fetchDashboardStats = async (token) => {
  const response = await axios.get(`${API_URL}/dashboard/stats`, getHeaders(token));
  return response.data;
};

export const fetchReportsData = async (token, range = 'weekly') => {
  const response = await axios.get(`${API_URL}/dashboard/reports?range=${range}`, getHeaders(token));
  return response.data;
};

// Customer API Services
export const fetchCustomers = async (token) => {
  const response = await axios.get(`${API_URL}/customers`, getHeaders(token));
  return response.data;
};

export const addCustomer = async (token, customerData) => {
  const response = await axios.post(`${API_URL}/customers`, customerData, getHeaders(token));
  return response.data;
};

export const updateCustomer = async (token, id, customerData) => {
  const response = await axios.put(`${API_URL}/customers/${id}`, customerData, getHeaders(token));
  return response.data;
};

export const deleteCustomer = async (token, id) => {
  const response = await axios.delete(`${API_URL}/customers/${id}`, getHeaders(token));
  return response.data;
};
