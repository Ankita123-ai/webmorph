import { AnimatePresence, motion } from 'framer-motion';
import { Braces, X } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

interface DeveloperDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function DeveloperDrawer({ open, onClose }: DeveloperDrawerProps) {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const history = useMorphStore((s) => s.history);
  const reducedMotion = signals.accessibility === 'reduced-motion';

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label="Developer LayoutSpec Drawer"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
          className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-xl rounded-xl border border-white/[0.14] bg-[#0C0C10]/95 p-4 shadow-2xl backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Braces className="h-4 w-4 text-[#10B981]" />
              <span className="text-xs font-semibold text-zinc-100">
                Developer · LayoutSpec JSON
              </span>
              <Badge tone="neutral">history: {history.length}</Badge>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close developer drawer"
              className="rounded-md border border-white/[0.08] bg-white/[0.03] p-1 text-zinc-400 transition-colors hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-2 flex flex-wrap gap-1.5 font-mono text-[10px] text-zinc-400">
            <span>flow({currentSpec.flow.length})</span>
            <span>·</span>
            <span>secondary({currentSpec.secondary.length})</span>
            <span>·</span>
            <span>hidden({currentSpec.hidden.length})</span>
          </div>

          <pre className="max-h-72 overflow-auto rounded-lg border border-white/[0.08] bg-[#09090B] p-3 font-mono text-[11px] leading-relaxed text-[#A5B4FC]">
            {JSON.stringify({ spec: currentSpec, signals }, null, 2)}
          </pre>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
