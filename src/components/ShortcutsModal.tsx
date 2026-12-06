import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_LIST = [
  { keys: 'Ctrl + K', description: 'Open Command Palette (intents, signals, actions)' },
  { keys: 'S', description: 'Toggle Right Drawer → Context Signals tab' },
  { keys: 'W', description: 'Toggle Right Drawer → Why this layout tab' },
  { keys: 'M', description: 'Toggle Right Drawer → What changed (Diff) tab' },
  { keys: 'L', description: 'Toggle Right Drawer → Adaptation Log tab' },
  { keys: 'E', description: 'Toggle Right Drawer → Evaluation tab' },
  { keys: 'D', description: 'Toggle Right Drawer → Developer JSON tab' },
  { keys: 'I', description: 'Toggle Right Drawer → Incident & Device Lab tab' },
  { keys: 'F', description: 'Toggle Focus Mode (clean recording layout)' },
  { keys: 'Ctrl + Z', description: 'Undo morph to previous layout in timeline' },
  { keys: 'Ctrl + Shift + Z', description: 'Redo morph forward in timeline' },
  { keys: '↑ / ↓ / Home / End', description: 'Navigate workflow steps in left sidebar' },
  { keys: '?', description: 'Toggle this keyboard shortcuts overlay' },
  { keys: 'Esc', description: 'Close active drawer, palette, or modal' },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full max-w-md rounded-[12px] border p-4 shadow-2xl"
        style={{
          borderColor: 'var(--border-strong)',
          backgroundColor: 'var(--surface)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            title="Close (Esc)"
            className="rounded p-1 text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
          {SHORTCUT_LIST.map((item) => (
            <li
              key={item.keys}
              className="flex items-center justify-between gap-3 rounded-[8px] border px-3 py-1.5 text-xs"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
            >
              <span className="text-[var(--text)]">{item.description}</span>
              <kbd
                className="shrink-0 rounded-[6px] border px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--text)]"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface)',
                }}
              >
                {item.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
