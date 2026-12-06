import { History, Play, X } from 'lucide-react';
import {
  FAILURE_WORKFLOW_STAGES,
  useWorkflowStore,
} from '../store/workflowStore';

export function ResumeWorkflowBanner() {
  const resumePrompt = useWorkflowStore((s) => s.resumePrompt);
  const resumeInvestigation = useWorkflowStore((s) => s.resumeInvestigation);
  const discardResume = useWorkflowStore((s) => s.discardResume);

  if (!resumePrompt) return null;

  const stageLabel =
    FAILURE_WORKFLOW_STAGES[resumePrompt.currentStageIndex]?.label ?? 'Root Cause';

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b px-4 py-2 sm:px-6"
      style={{
        borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--border))',
        backgroundColor: 'color-mix(in srgb, var(--accent) 10%, var(--surface))',
      }}
    >
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <History className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <span className="font-medium text-[var(--text)]">
            Resume your investigation at{' '}
            <strong style={{ color: 'var(--accent)' }}>{stageLabel}</strong>?
          </span>
          {resumePrompt.selectedTxIds.length > 0 && (
            <span className="font-mono text-[11px] text-[var(--muted)]">
              ({resumePrompt.selectedTxIds.length} rows selected
              {resumePrompt.draftNote.trim() ? ' · unsent note saved' : ''})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resumeInvestigation}
            className="inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Play className="h-3 w-3" />
            Resume
          </button>
          <button
            type="button"
            onClick={discardResume}
            aria-label="Discard saved investigation"
            title="Discard saved investigation"
            className="inline-flex items-center gap-1 rounded-[6px] border px-2 py-1 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--text)]"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
          >
            <X className="h-3 w-3" />
            Discard
          </button>
        </div>
      </div>
    </div>
  );
}
