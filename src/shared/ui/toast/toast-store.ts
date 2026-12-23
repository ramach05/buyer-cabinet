import { readonly, shallowReactive } from "vue";

interface ToastItem {
  id: number;
  message: string;
}

const TOAST_TTL_MS = 5_000;

const toasts = shallowReactive<ToastItem[]>([]);
const timers = new Map<number, number>();
let nextId = 0;

/** Показывает подтверждение действия и убирает его через 5 секунд. */
export const showToast = (message: string): void => {
  const id = nextId;
  nextId += 1;
  toasts.push({ id, message });

  const timer = window.setTimeout(() => {
    const index = toasts.findIndex((toast) => toast.id === id);
    if (index !== -1) {
      toasts.splice(index, 1);
    }
    timers.delete(id);
  }, TOAST_TTL_MS);

  timers.set(id, timer);
};

export const useToasts = () => readonly(toasts);

/** Сбрасывает очередь между тестами, чтобы таймеры не текли. */
export const resetToasts = (): void => {
  for (const timer of timers.values()) {
    window.clearTimeout(timer);
  }
  timers.clear();
  toasts.splice(0, toasts.length);
};
