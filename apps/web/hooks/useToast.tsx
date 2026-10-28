'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
}

interface ToastContextType {
  toasts: ToastMessage[];
  showToast: (title: string, subtitle?: string) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((title: string, subtitle?: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, title, subtitle }]);

    // Auto-dismiss after 2.6 seconds per BUNLO specification
    setTimeout(() => {
      removeToast(id);
    }, 2600);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextType {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
