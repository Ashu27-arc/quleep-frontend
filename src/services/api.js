import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://quleep-backend-r67e.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

export const checkHealth = async () => {
  const { data } = await api.get('/health');
  return data;
};

export const fetchModels = async () => {
  const { data } = await api.get('/models');
  return data;
};

export const uploadModel = async (file, name, onUploadProgress) => {
  const formData = new FormData();
  formData.append('model', file);
  if (name) {
    formData.append('name', name);
  }

  const { data } = await api.post('/models/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onUploadProgress) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percent);
      }
    },
  });
  return data;
};

export const deleteModel = async (id) => {
  const { data } = await api.delete(`/models/${id}`);
  return data;
};

export const fetchSettings = async () => {
  const { data } = await api.get('/settings');
  return data;
};

export const saveSettings = async (settings) => {
  const { data } = await api.post('/settings', settings);
  return data;
};

export default api;
