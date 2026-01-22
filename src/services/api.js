import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Polaroid API endpoints
export const polaroidAPI = {
  // Get all polaroids
  getAll: () => api.get('/polaroids'),
  
  // Get polaroid by ID
  getById: (id) => api.get(`/polaroids/${id}`),
  
  // Create new polaroid
  create: (data) => api.post('/polaroids', data),
  
  // Update polaroid
  update: (id, data) => api.put(`/polaroids/${id}`, data),
  
  // Delete polaroid
  delete: (id) => api.delete(`/polaroids/${id}`),
  
  // Upload image to Cloudinary
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    return api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Upload image data (base64)
  uploadImageData: async (imageData) => {
    return api.post('/upload/image', { imageData }, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};

// User API endpoints (optional for MVP)
export const userAPI = {
  register: (data) => api.post('/users/register', data),
  login: (data) => api.post('/users/login', data),
  getProfile: () => api.get('/users/profile'),
};

export default api;