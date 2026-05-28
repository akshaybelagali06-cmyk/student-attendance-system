import api from './api';

const authService = {
  login: async (credentials) => {
    return api.post('/auth/login', credentials);
  },

  register: async (userData) => {
    return api.post('/auth/register', userData);
  },

  getMe: async () => {
    return api.get('/auth/me');
  },

  updateProfile: async (profileData) => {
    return api.put('/auth/profile', profileData);
  },

  changePassword: async (passwordData) => {
    return api.post('/auth/change-password', passwordData);
  },

  logout: async () => {
    return api.post('/auth/logout');
  },
};

export default authService;
