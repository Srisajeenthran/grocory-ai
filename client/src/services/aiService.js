import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/ai';

export const sendChatMessage = async (token, message, context = {}) => {
  const response = await axios.post(`${API_URL}/chat`, {
    message,
    context
  }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getChatHistory = async (token) => {
  const response = await axios.get(`${API_URL}/history`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
