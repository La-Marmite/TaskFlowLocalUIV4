import { create } from 'zustand';

interface SpinnerState {
  isSpinning: boolean;
  message: string;
  showSpinner: (message?: string, duration?: number) => void;
  hideSpinner: () => void;
}

export const useSpinnerNotification = create<SpinnerState>((set) => ({
  isSpinning: false,
  message: '',
  showSpinner: (message = '', duration = 1500) => {
    set({ isSpinning: true, message });
    setTimeout(() => {
      set({ isSpinning: false, message: '' });
    }, duration);
  },
  hideSpinner: () => set({ isSpinning: false, message: '' }),
}));
