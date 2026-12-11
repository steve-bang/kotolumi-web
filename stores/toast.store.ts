import { create } from 'zustand';

export interface Toast {
  id: number;
  tone: 'success' | 'error';
  message: string;
  /** A toast with an action never closes by itself. */
  action?: { label: string; run: () => void };
}

interface ToastState {
  toasts: Toast[];
  show: (toast: Omit<Toast, 'id'>) => void;
  dismiss: (id: number) => void;
  /** Removes every toast showing this message. */
  dismissMessage: (message: string) => void;
}

const MAX_VISIBLE = 3;
let nextId = 1;

/** Short messages shown above the navigation bar. */
export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (toast) =>
    set((s) => ({
      // The same message shown again replaces the old one (and restarts its timer).
      toasts: [
        ...s.toasts.filter((t) => t.message !== toast.message),
        { ...toast, id: nextId++ },
      ].slice(-MAX_VISIBLE),
    })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  dismissMessage: (message) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.message !== message) })),
}));

/** For code outside React components. */
export const showToast = (toast: Omit<Toast, 'id'>) => useToastStore.getState().show(toast);
