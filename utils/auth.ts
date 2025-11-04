import { useAuthStore } from '@/store/authStore';

export const getToken = () => {
  return useAuthStore.getState().token;
};

export const isAuthenticated = () => {
  return useAuthStore.getState().isAuthenticated;
};

export const logout = () => {
  useAuthStore.getState().logout();
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
};

