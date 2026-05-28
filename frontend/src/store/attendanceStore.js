import { create } from 'zustand';
import attendanceService from '../services/attendanceService';
import useUiStore from './uiStore';

const useAttendanceStore = create((set, get) => ({
  sessionAttendance: [],
  studentAttendance: [],
  pagination: { page: 1, limit: 50, total: 0, pages: 1 },
  isLoading: false,
  isRecognizing: false,

  fetchSessionAttendance: async (sessionId, params = {}) => {
    set({ isLoading: true });
    try {
      const response = await attendanceService.getSessionAttendance(sessionId, params);
      const { records, pagination } = response.data;
      set({ sessionAttendance: records, pagination, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
    }
  },

  fetchStudentAttendance: async (studentId, params = {}) => {
    set({ isLoading: true });
    try {
      const response = await attendanceService.getStudentAttendance(studentId, params);
      const { records, pagination } = response.data;
      set({ studentAttendance: records, pagination, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
    }
  },

  markManual: async (manualData) => {
    try {
      const response = await attendanceService.markManual(manualData);
      useUiStore.getState().addToast('Attendance marked manually', 'success');
      
      // Update local state if the session matches
      const { sessionAttendance } = get();
      const updatedRecord = response.data;
      
      const exists = sessionAttendance.some((r) => r._id === updatedRecord._id);
      if (exists) {
        set({
          sessionAttendance: sessionAttendance.map((r) =>
            r._id === updatedRecord._id ? updatedRecord : r
          ),
        });
      } else {
        // If not in local array, refresh list
        get().fetchSessionAttendance(manualData.sessionId);
      }
      return updatedRecord;
    } catch (error) {
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  updateAttendance: async (id, updateData) => {
    try {
      const response = await attendanceService.update(id, updateData);
      useUiStore.getState().addToast('Attendance record updated', 'success');
      
      const { sessionAttendance } = get();
      set({
        sessionAttendance: sessionAttendance.map((r) =>
          r._id === id ? { ...r, ...response.data } : r
        ),
      });
      return response.data;
    } catch (error) {
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  recognizeFrame: async (imageBase64, sessionId) => {
    if (get().isRecognizing) return null;
    set({ isRecognizing: true });
    try {
      const response = await attendanceService.recognize(imageBase64, sessionId);
      set({ isRecognizing: false });
      
      const result = response.data;
      
      // Display toast notification if new students were marked present
      const newRecognitions = result.recognized?.filter((r) => r.isNew) || [];
      if (newRecognitions.length > 0) {
        newRecognitions.forEach((student) => {
          useUiStore.getState().addToast(
            `Marked present: ${student.name} (${(student.confidence * 100).toFixed(0)}%)`,
            'success',
            3000
          );
        });
      }

      return result;
    } catch (error) {
      set({ isRecognizing: false });
      // Suppress spamming errors on frame recognition, log to console
      console.error('Frame recognition error:', error.message);
      return null;
    }
  },
}));

export default useAttendanceStore;
