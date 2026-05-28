import api from './api';

const attendanceService = {
  recognize: async (image, sessionId) => {
    return api.post('/attendance/recognize', { image, sessionId });
  },

  getSessionAttendance: async (sessionId, params = {}) => {
    return api.get(`/attendance/session/${sessionId}`, { params });
  },

  getStudentAttendance: async (studentId, params = {}) => {
    return api.get(`/attendance/student/${studentId}`, { params });
  },

  markManual: async (manualData) => {
    return api.post('/attendance/mark-manual', manualData);
  },

  update: async (id, updateData) => {
    return api.put(`/attendance/${id}`, updateData);
  },
};

export default attendanceService;
