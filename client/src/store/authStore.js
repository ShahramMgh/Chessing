import { create } from 'zustand';
import { api } from '../lib/api.js';

// Signed-in user (or null). The session itself lives in an httpOnly cookie the
// browser sends automatically; this store only mirrors the public profile.
export const useAuthStore = create((set, get) => ({
  user: null,
  loaded: false,
  modal: null, // 'login' | 'register' | null

  async refresh() {
    try {
      const { user } = await api('/api/auth/me');
      set({ user, loaded: true });
    } catch {
      set({ user: null, loaded: true });
    }
  },

  openModal(kind = 'login') {
    set({ modal: kind });
  },
  closeModal() {
    set({ modal: null });
  },

  async login(username, password) {
    const { user } = await api('/api/auth/login', { method: 'POST', body: { username, password } });
    set({ user, modal: null });
    return user;
  },

  async register(username, password) {
    const { user } = await api('/api/auth/register', { method: 'POST', body: { username, password } });
    set({ user, modal: null });
    return user;
  },

  async logout() {
    await api('/api/auth/logout', { method: 'POST', body: {} }).catch(() => {});
    set({ user: null });
  },

  // Called after an online game so the header shows the new rating.
  setUser(user) {
    set({ user });
  },
}));

/** The rating the professor adapts to: your Elo when signed in, else your declared level. */
export function learnerRating(declared) {
  return useAuthStore.getState().user?.rating ?? declared ?? 1200;
}
