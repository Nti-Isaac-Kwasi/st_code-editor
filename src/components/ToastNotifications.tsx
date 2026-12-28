import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/studio';

interface ToastNotificationsProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastNotifications({ toasts, onDismiss }: ToastNotificationsProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-lg"
        >
          <span className="mt-0.5 shrink-0">
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />}
            {toast.type === 'error' && <XCircle className="w-4 h-4 text-[var(--danger)]" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-[var(--warning)]" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-[var(--accent)]" />}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[var(--text-primary)]">{toast.title}</p>
            {toast.description && (
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
