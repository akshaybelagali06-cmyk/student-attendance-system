import { create } from 'zustand';
import studentService from '../services/studentService';
import useUiStore from './uiStore';

const useStudentStore = create((set, get) => ({
  students: [],
  selectedStudent: null,
  departments: [],
  pagination: { page: 1, limit: 20, total: 0, pages: 1 },
  isLoading: false,
  isActionLoading: false,

  fetchStudents: async (params = {}) => {
    set({ isLoading: true });
    try {
      const response = await studentService.getAll(params);
      const { students, pagination } = response.data;
      set({ students, pagination, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
    }
  },

  fetchStudent: async (id) => {
    set({ isLoading: true });
    try {
      const response = await studentService.getById(id);
      set({ selectedStudent: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
    }
  },

  fetchDepartments: async () => {
    try {
      const response = await studentService.getDepartments();
      set({ departments: response.data });
    } catch (error) {
      console.error('Failed to fetch departments:', error.message);
    }
  },

  createStudent: async (studentData) => {
    set({ isActionLoading: true });
    try {
      const response = await studentService.create(studentData);
      useUiStore.getState().addToast('Student created successfully', 'success');
      set({ isActionLoading: false });
      return response.data;
    } catch (error) {
      set({ isActionLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  updateStudent: async (id, studentData) => {
    set({ isActionLoading: true });
    try {
      const response = await studentService.update(id, studentData);
      set({ selectedStudent: response.data, isActionLoading: false });
      useUiStore.getState().addToast('Student updated successfully', 'success');
      return response.data;
    } catch (error) {
      set({ isActionLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  deleteStudent: async (id) => {
    set({ isActionLoading: true });
    try {
      await studentService.delete(id);
      set((state) => ({
        students: state.students.filter((s) => s._id !== id),
        isActionLoading: false,
      }));
      useUiStore.getState().addToast('Student deleted successfully', 'success');
    } catch (error) {
      set({ isActionLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  uploadFaceImages: async (id, files) => {
    set({ isActionLoading: true });
    try {
      const response = await studentService.uploadFaceImages(id, files);
      set({ selectedStudent: response.data, isActionLoading: false });
      useUiStore.getState().addToast('Face images uploaded successfully', 'success');
      return response.data;
    } catch (error) {
      set({ isActionLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  registerFace: async (id) => {
    set({ isActionLoading: true });
    try {
      const response = await studentService.registerFace(id);
      set({ selectedStudent: response.data.student, isActionLoading: false });
      useUiStore.getState().addToast('Face biometric registered successfully', 'success');
      return response.data;
    } catch (error) {
      set({ isActionLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  removeFaceImage: async (id, imageId) => {
    set({ isActionLoading: true });
    try {
      const response = await studentService.removeFaceImage(id, imageId);
      set({ selectedStudent: response.data, isActionLoading: false });
      useUiStore.getState().addToast('Face image removed', 'success');
      return response.data;
    } catch (error) {
      set({ isActionLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },
}));

export default useStudentStore;
