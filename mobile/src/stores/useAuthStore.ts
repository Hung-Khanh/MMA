import { create } from 'zustand';
import { authService } from '../services/authService';

export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  phone?: string;
}

interface AuthState {
  accessToken: string | null;
  user: User | null;
  loading: boolean;
  setAccessToken: (token: string | null) => void;
  setUser: (user: User) => void;
  clearState: () => void;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (username: string, password: string, email: string, firstName: string, lastName: string) => Promise<void>;
  signOut: () => Promise<void>;
  fetchMe: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  loading: false,

  setAccessToken: (token) => set({ accessToken: token }),
  setUser: (user) => set({ user }),
  clearState: () => set({ accessToken: null, user: null }),

  signIn: async (username, password) => {
    set({ loading: true });
    try {
      const data = await authService.signIn(username, password);
      set({ accessToken: data.accessToken });
      await get().fetchMe();
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (username, password, email, firstName, lastName) => {
    set({ loading: true });
    try {
      await authService.signUp(username, password, email, firstName, lastName);
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    try {
      await authService.signOut();
    } finally {
      set({ accessToken: null, user: null });
    }
  },

  fetchMe: async () => {
    set({ loading: true });
    try {
      const user = await authService.fetchMe();
      set({ user });
    } catch {
      set({ accessToken: null, user: null });
    } finally {
      set({ loading: false });
    }
  },

  refresh: async () => {
    try {
      const token = await authService.refresh();
      set({ accessToken: token });
      if (!get().user) await get().fetchMe();
    } catch {
      set({ accessToken: null, user: null });
    }
  },
}));
