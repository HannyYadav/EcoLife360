import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' }
});

// Transport
export const getRoute = (data) => api.post('/transport/route', data);
export const parseNLP = (query) => api.post('/transport/nlp', { query });
export const getTransportModes = () => api.get('/transport/modes');

// Sustainability
export const getScore = (data) => api.post('/sustainability/score', data);
export const getPredictions = (data) => api.post('/sustainability/predict', data);
export const getTips = () => api.get('/sustainability/tips');

// Chat
export const sendMessage = (message, context, history) =>
  api.post('/chat/message', { message, context, history });

// Dashboard
export const getDashboardSummary = () => api.get('/dashboard/summary');

export default api;
