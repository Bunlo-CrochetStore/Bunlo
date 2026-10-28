'use client';

import React from 'react';
import { useToast } from '../hooks/useToast';
import { Check } from 'lucide-react';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-canvas border border-border shadow-[0_12px_32px_rgba(0,0,0,0.08)] px-5 py-3.5 rounded-full flex items-center gap-3 animate-toast-slide-up"
        >
          <div className="w-5 h-5 rounded-full bg-terracotta text-white flex items-center justify-center shrink-0">
            <Check size={12} strokeWidth={3} />
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold tracking-wide uppercase text-ink">
              {toast.title}
            </span>
            {toast.subtitle && (
              <span className="text-[11px] text-muted font-mono">
                {toast.subtitle}
              </span>
            )}
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="ml-3 text-muted hover:text-ink text-xs transition-colors"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
