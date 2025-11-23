import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const searchEvents = async (searchParams) => {
  try {
      // Use GET with query params so multiple fields can be passed as querystring
      const response = await api.get('/search/', { params: searchParams });
    return response.data;
  } catch (error) {
    console.error('Search error:', error);
    throw error.response?.data || { error: error.message };
  }
};

export const uploadFiles = async (files) => {
  try {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    console.log('FormData contents:');
    for (let [key, value] of formData.entries()) {
      console.log(`  ${key}: ${value.name || value}`);
    }

    const response = await axios.post(`${API_BASE_URL}/upload/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('Upload response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Upload error:', error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      throw error.response.data;
    }
    throw { error: error.message };
  }
};

export const getSearchFields = async () => {
  try {
    const response = await api.get('/fields/');
    return response.data;
  } catch (error) {
    console.error('Fields error:', error);
    throw error.response?.data || { error: error.message };
  }
};

export const getStats = async () => {
  try {
    const response = await api.get('/stats/');
    return response.data;
  } catch (error) {
    console.error('Stats error:', error);
    throw error.response?.data || { error: error.message };
  }
};

export default api;
