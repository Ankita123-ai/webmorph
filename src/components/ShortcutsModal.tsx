import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_LIST = [
  { keys: 'Ctrl + K', description: 'Open full Command Palette (intents, signals, actions)' },
  { keys: 'Ctrl + Z', description: 'Undo morph to previous layout in timeline' },
  { keys: 'Ctrl + Shift + Z', description: 'Redo morph forward in timeline' },
  { keys: '↑ / ↓', description: 'Move between workflow steps in left sidebar' },
  { keys: 'Home / End', description: 'Jump to first or last workflow step in sidebar' },
  { keys: '?', description: 'Toggle this keyboard shortcuts overlay' },
  { keys: 'Esc', description: 'Close active palette, tour, or modal' },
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

        <ul className="space-y-2">
          {SHORTCUT_LIST.map((item) => (
            <li
              key={item.keys}
              className="flex items-center justify-between gap-3 rounded-[8px] border px-3 py-2 text-xs"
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
