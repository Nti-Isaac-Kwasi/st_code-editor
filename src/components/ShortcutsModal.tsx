import { X } from 'lucide-react';
import { SHORTCUTS } from '../data/shortcuts';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;

  const categories = ['Workspace', 'Editor', 'View'] as const;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <h2 id="shortcuts-title" className="text-sm font-semibold text-[var(--text-primary)]">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            aria-label="Close shortcuts"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {categories.map((cat) => (
            <div key={cat}>
              <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2.5">{cat}</h3>
              <div className="divide-y divide-[var(--border-subtle)]/60">
                {SHORTCUTS.filter((s) => s.category === cat).map((item) => (
                  <div
                    key={item.description}
                    className="flex items-center justify-between gap-4 py-2 text-xs"
                  >
                    <span className="text-[var(--text-secondary)]">{item.description}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, idx) => (
                        <span key={k} className="flex items-center gap-1">
                          <kbd className="px-1.5 py-0.5 rounded border border-[var(--border-strong)] bg-[var(--bg-editor)] font-mono text-[11px] text-[var(--text-primary)]">
                            {k}
                          </kbd>
                          {idx < item.keys.length - 1 && (
                            <span className="text-[var(--text-muted)] text-[10px]">+</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]/40 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
