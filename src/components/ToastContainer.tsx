import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';

export function ToastContainer() {
  const toasts = useMorphStore((s) => s.toasts);
  const dismissToast = useMorphStore((s) => s.dismissToast);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const reducedMotion = useMorphStore(
    (s) => s.signals.accessibility === 'reduced-motion',
  );

  const instant = a11yMode || reducedMotion;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-20 left-4 z-40 flex flex-col gap-2 sm:bottom-9"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const dotColor =
            toast.tone === 'success'
              ? 'var(--success)'
              : toast.tone === 'warning'
                ? 'var(--warning)'
                : toast.tone === 'accent'
                  ? 'var(--accent)'
                  : 'var(--muted)';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: instant ? 0 : 12, scale: instant ? 1 : 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: instant ? 0 : 8, scale: instant ? 1 : 0.96 }}
              transition={instant ? { duration: 0 } : { duration: 0.18 }}
              className="pointer-events-auto flex items-center gap-2 rounded-[10px] border px-3 py-2 text-xs shadow-lg"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--surface)',
                boxShadow: 'var(--shadow-elevated)',
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: dotColor }} />
              <span className="text-[var(--text)]">{toast.text}</span>
              {toast.onUndo && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onUndo?.();
                    dismissToast(toast.id);
                  }}
                  className="ml-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] hover:bg-white/[0.08]"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                title="Dismiss"
                className="ml-1 rounded p-0.5 text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
