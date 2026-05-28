import api from './api';

const sessionService = {
  create: async (sessionData) => {
    return api.post('/sessions', sessionData);
  },

  getAll: async (params = {}) => {
    return api.get('/sessions', { params });
  },

  getById: async (id) => {
    return api.get(`/sessions/${id}`);
  },

  end: async (id) => {
    return api.put(`/sessions/${id}/end`);
  },

  cancel: async (id) => {
    return api.delete(`/sessions/${id}`);
  },
};

export default sessionService;
