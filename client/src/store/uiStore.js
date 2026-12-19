import { create } from 'zustand';

// App-shell state shared by screens that are loaded lazily.
// immersive: a game is in progress on a phone, so the bottom navigation hides.
export const useUiStore = create((set) => ({
  immersive: false,
  setImmersive: (immersive) => set({ immersive }),
}));
