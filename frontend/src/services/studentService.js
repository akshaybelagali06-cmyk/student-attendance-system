import api from './api';

const studentService = {
  getAll: async (params = {}) => {
    return api.get('/students', { params });
  },

  getById: async (id) => {
    return api.get(`/students/${id}`);
  },

  create: async (studentData) => {
    return api.post('/students', studentData);
  },

  update: async (id, studentData) => {
    return api.put(`/students/${id}`, studentData);
  },

  delete: async (id) => {
    return api.delete(`/students/${id}`);
  },

  uploadFaceImages: async (id, files) => {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('images', files[i]);
    }
    return api.post(`/students/${id}/face`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  registerFace: async (id) => {
    return api.post(`/students/${id}/register-face`);
  },

  removeFaceImage: async (id, imageId) => {
    return api.delete(`/students/${id}/face/${imageId}`);
  },

  getDepartments: async () => {
    return api.get('/students/departments');
  },
};

export default studentService;
