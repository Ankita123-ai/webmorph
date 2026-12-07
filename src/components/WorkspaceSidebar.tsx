import {
  Activity,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutDashboard,
  Lightbulb,
  PanelLeftClose,
  Settings,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react';
import type { UserRole } from '../engine/types';
import { navigate } from '../router';
import { useAuthStore } from '../store/authStore';
import { useMorphStore } from '../store/morphStore';
import type { AppPageId } from './workspacePageMeta';

const ROLE_LABEL: Record<UserRole, string> = {
  'ops-engineer': 'Ops Engineer',
  executive: 'Executive',
  'support-agent': 'Support Agent',
};

const NAV_ITEMS: { id: AppPageId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'workspace', label: 'Workspace', icon: Activity },
  { id: 'signals', label: 'Signals', icon: SlidersHorizontal },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
  { id: 'history', label: 'History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface WorkspaceSidebarProps {
  activePage: AppPageId;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function WorkspaceSidebar({
  activePage,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: WorkspaceSidebarProps) {
  const session = useAuthStore((s) => s.session);
  const role = useMorphStore((s) => s.signals.role);
  const currentIntent = useMorphStore((s) => s.currentSpec.intent);

  const initials = getInitials(session?.name ?? 'WebMorph User');
  const personaLabel = ROLE_LABEL[role] ?? 'Ops Engineer';

  const handleSelectPage = (page: AppPageId) => {
    navigate(page === 'overview' ? '/app/overview' : `/app/${page}`);
    onCloseMobile();
  };

  const renderNavContent = (isCompact: boolean) => (
    <div
      className="flex h-full flex-col justify-between text-slate-200"
      style={{ backgroundColor: 'var(--sidebar)' }}
    >
      <div>
        {/* Brand + collapse toggle */}
        <div
          className={`flex h-14 items-center border-b border-white/[0.08] px-3 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          {!isCompact && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left"
              title="Back to WebMorph landing page"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Zap className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-bold tracking-tight text-white">
                WebMorph
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:flex"
          >
            {isCompact ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav aria-label="Workspace pages" className="space-y-1 p-2.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const hasMorphedBadge =
              item.id === 'workspace' && currentIntent !== 'full_dashboard';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                title={isCompact ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-xs font-medium transition-colors ${
                  isCompact ? 'justify-center' : 'justify-between'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: 'rgba(91, 91, 240, 0.18)',
                        color: '#FFFFFF',
                        boxShadow: 'inset 2px 0 0 0 var(--accent)',
                      }
                    : { color: '#9BA1B4' }
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={isActive ? { color: 'var(--accent)' } : undefined}
                  />
                  {!isCompact && <span>{item.label}</span>}
                </span>
                {!isCompact && hasMorphedBadge && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom user chip */}
      <div className="border-t border-white/[0.08] p-2.5">
        <div
          className={`flex items-center gap-2.5 rounded-[10px] bg-white/[0.04] p-2 ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {initials}
          </span>
          {!isCompact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {session?.name ?? 'Guest Operator'}
              </p>
              <p className="truncate font-mono text-[10px] text-indigo-300">
                {personaLabel}
              </p>
              <p className="truncate text-[10px] text-slate-400">
                {session?.isGuest ? 'Session until tab closes' : 'Saved on this device'}
              </p>
            </div>
          )}
        </div>

        {!isCompact && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="mt-2 hidden w-full items-center justify-center gap-1 rounded-md py-1 font-mono text-[10px] text-slate-400 hover:bg-white/5 hover:text-slate-200 lg:flex"
          >
            <ChevronLeft className="h-3 w-3" />
            Collapse
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`hidden shrink-0 border-r transition-[width] duration-200 lg:block ${
          collapsed ? 'w-16' : 'w-56'
        }`}
        style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(collapsed)}</div>
      </aside>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 shadow-2xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
