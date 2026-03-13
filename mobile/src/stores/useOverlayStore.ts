import { create } from 'zustand';

interface OverlayState {
  visible: boolean;
  text: string;
  isSuccess: boolean;
  showOverlay: (text: string, isSuccess?: boolean) => void;
  hideOverlay: () => void;
}

export const useOverlayStore = create<OverlayState>((set) => ({
  visible: false,
  text: 'SYSTEM STATUS: ENCRYPTING',
  isSuccess: false,
  showOverlay: (text, isSuccess = false) => set({ visible: true, text, isSuccess }),
  hideOverlay: () => set({ visible: false }),
}));
