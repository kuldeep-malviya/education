import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      status: 'idle',
      setSession: (user, accessToken) => set({ user, accessToken, status: 'authenticated' }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setUser: (user) => set({ user }),
      setStatus: (status) => set({ status }),
      clear: () => set({ user: null, accessToken: null, status: 'unauthenticated' }),
    }),
    { name: 'edugyaan-auth', partialize: (s) => ({ accessToken: s.accessToken }) }
  )
);
