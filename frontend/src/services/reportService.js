import api from './api';

const reportService = {
  getDashboardStats: async () => {
    return api.get('/dashboard/stats');
  },

  getChartData: async (days = 7) => {
    return api.get('/dashboard/charts', { params: { days } });
  },

  getDailyReport: async (date) => {
    return api.get('/reports/daily', { params: { date } });
  },

  getMonthlyReport: async (year, month) => {
    return api.get('/reports/monthly', { params: { year, month } });
  },

  getStudentReport: async (id) => {
    return api.get(`/reports/student/${id}`);
  },

  getDepartmentReport: async () => {
    return api.get('/reports/department');
  },

  exportCSV: async (date) => {
    // Return raw blob response for downloading
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('token');
    
    // We can fetch via axios with blob response type to keep it secure with token header
    const response = await fetch(`${baseUrl}/reports/export/csv?date=${date}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Export CSV failed');
    }
    
    return response.blob();
  }
};

export default reportService;
