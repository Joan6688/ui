import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { TaskStatus } from '../TaskStatus/TaskStatus';
import type { TaskStatusState } from '../TaskStatus/TaskStatus';

export type ToastPosition = 'bottom-right' | 'top-right';

export interface ToastOptions {
  status: TaskStatusState;
  label: string;
  /** Auto-dismiss delay. Loading toasts stay until updated or dismissed. */
  duration?: number;
}

export interface ToastApi {
  show: (options: ToastOptions) => number;
  update: (id: number, options: Partial<ToastOptions>) => void;
  dismiss: (id?: number) => void;
  loading: (label: string, duration?: number) => number;
  success: (label: string, duration?: number) => number;
  error: (label: string, duration?: number) => number;
}

export interface ToastProviderProps {
  children: ReactNode;
  position?: ToastPosition;
}

interface ToastItem extends ToastOptions {
  id: number;
}

const ToastContext = createContext<ToastApi | null>(null);
const EXIT_DURATION = 560;
const DEFAULT_DURATION = 2600;

export function ToastProvider({
  children,
  position = 'bottom-right',
}: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const itemsRef = useRef<ToastItem[]>([]);
  const idRef = useRef(0);
  const autoTimers = useRef(new Map<number, number>());
  const exitTimers = useRef(new Map<number, number>());
  itemsRef.current = items;

  const clearAuto = (id: number) => {
    const timer = autoTimers.current.get(id);
    if (timer !== undefined) window.clearTimeout(timer);
    autoTimers.current.delete(id);
  };

  const clearExit = (id: number) => {
    const timer = exitTimers.current.get(id);
    if (timer !== undefined) window.clearTimeout(timer);
    exitTimers.current.delete(id);
  };

  useEffect(() => {
    return () => {
      autoTimers.current.forEach((timer) => window.clearTimeout(timer));
      exitTimers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const remove = (id: number) => {
    clearAuto(id);
    clearExit(id);
    const next = itemsRef.current.filter((item) => item.id !== id);
    itemsRef.current = next;
    setItems(next);
  };

  const dismiss = (id?: number) => {
    const targets =
      id === undefined ? itemsRef.current.map((item) => item.id) : [id];
    if (targets.length === 0) return;

    const next = itemsRef.current.map((item) =>
      targets.includes(item.id) ? { ...item, status: 'idle' as const } : item,
    );
    itemsRef.current = next;
    setItems(next);

    targets.forEach((targetId) => {
      clearAuto(targetId);
      clearExit(targetId);
      const timer = window.setTimeout(() => remove(targetId), EXIT_DURATION);
      exitTimers.current.set(targetId, timer);
    });
  };

  const schedule = (item: ToastItem) => {
    clearAuto(item.id);
    const duration = item.duration ?? (item.status === 'loading' ? 0 : DEFAULT_DURATION);
    if (duration <= 0) return;

    const timer = window.setTimeout(() => dismiss(item.id), duration);
    autoTimers.current.set(item.id, timer);
  };

  const show = (options: ToastOptions) => {
    const id = ++idRef.current;
    const item: ToastItem = { ...options, id };
    itemsRef.current = [...itemsRef.current, item];
    setItems(itemsRef.current);
    schedule(item);
    return id;
  };

  const update = (id: number, options: Partial<ToastOptions>) => {
    const existing = itemsRef.current.find((item) => item.id === id);
    if (!existing) return;

    clearExit(id);
    const nextStatus = options.status ?? existing.status;
    const next: ToastItem = {
      ...existing,
      status: nextStatus,
      label: options.label ?? existing.label,
      duration:
        options.duration ??
        (nextStatus === 'loading' ? 0 : DEFAULT_DURATION),
    };

    if (next.status === 'idle') {
      dismiss(id);
      return;
    }

    itemsRef.current = itemsRef.current.map((item) =>
      item.id === id ? next : item,
    );
    setItems(itemsRef.current);
    schedule(next);
  };

  const api: ToastApi = {
    show,
    update,
    dismiss,
    loading: (label, duration = 0) => show({ status: 'loading', label, duration }),
    success: (label, duration = DEFAULT_DURATION) =>
      show({ status: 'success', label, duration }),
    error: (label, duration = DEFAULT_DURATION) =>
      show({ status: 'error', label, duration }),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      {items.length > 0 &&
        createPortal(
          <div className="fui-toast-viewport" data-position={position}>
            {items.map((item) => (
              <div key={item.id} className="fui-toast">
                <TaskStatus status={item.status} label={item.label} />
              </div>
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside a ToastProvider');
  }
  return context;
}
