'use client';

import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (user: User, token: string) => void;
  logout: () => void;
  hydrate: () => void;
}

// Hydrate function to load from localStorage
const hydrateAuth = (): { user: User | null; token: string | null } => {
  if (typeof window === 'undefined') {
    return { user: null, token: null };
  }
  
  try {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.user && parsed.token) {
        return { user: parsed.user, token: parsed.token };
      }
    }
  } catch (e) {
    console.error('Failed to parse auth storage:', e);
    localStorage.removeItem('auth-storage');
  }
  
  return { user: null, token: null };
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isHydrated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setToken: (token) => set({ token }),
  login: (user, token) => {
    set({ user, token, isAuthenticated: true });
    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth-storage', JSON.stringify({ user, token, isAuthenticated: true }));
    }
  },
  logout: () => {
    set({ user: null, token: null, isAuthenticated: false });
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-storage');
    }
  },
  hydrate: () => {
    const { user, token } = hydrateAuth();
    set({ user, token, isAuthenticated: !!(user && token), isHydrated: true });
  },
}));

// Auto-hydrate on store creation (client-side only)
if (typeof window !== 'undefined') {
  useAuthStore.getState().hydrate();
}
