import { create } from 'zustand';
import sessionService from '../services/sessionService';
import useUiStore from './uiStore';

const useSessionStore = create((set, get) => ({
  sessions: [],
  activeSession: null,
  selectedSession: null,
  pagination: { page: 1, limit: 20, total: 0, pages: 1 },
  isLoading: false,

  fetchSessions: async (params = {}) => {
    set({ isLoading: true });
    try {
      const response = await sessionService.getAll(params);
      const { sessions, pagination } = response.data;
      set({ sessions, pagination, isLoading: false });
      
      // If we are looking for active session, update activeSession state
      if (params.status === 'active') {
        set({ activeSession: sessions[0] || null });
      }
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
    }
  },

  fetchSession: async (id) => {
    set({ isLoading: true });
    try {
      const response = await sessionService.getById(id);
      set({ selectedSession: response.data, isLoading: false });
      return response.data;
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
    }
  },

  checkActiveSession: async () => {
    try {
      const response = await sessionService.getAll({ status: 'active', limit: 1 });
      const { sessions } = response.data;
      const active = sessions[0] || null;
      set({ activeSession: active });
      return active;
    } catch (error) {
      console.error('Failed to check active session:', error.message);
      return null;
    }
  },

  createSession: async (sessionData) => {
    set({ isLoading: true });
    try {
      const response = await sessionService.create(sessionData);
      const session = response.data;
      set({ activeSession: session, isLoading: false });
      useUiStore.getState().addToast('Attendance session started!', 'success');
      return session;
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  endSession: async (id) => {
    set({ isLoading: true });
    try {
      const response = await sessionService.end(id);
      set({ activeSession: null, isLoading: false });
      useUiStore.getState().addToast('Session completed successfully', 'success');
      return response.data;
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },

  cancelSession: async (id) => {
    set({ isLoading: true });
    try {
      const response = await sessionService.cancel(id);
      set({ activeSession: null, isLoading: false });
      useUiStore.getState().addToast('Session cancelled', 'info');
      return response.data;
    } catch (error) {
      set({ isLoading: false });
      useUiStore.getState().addToast(error.message, 'error');
      throw error;
    }
  },
}));

export default useSessionStore;
