import { useEffect, useMemo, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Cpu,
  Layers,
  LayoutGrid,
  MessageSquareHeart,
  Play,
  Sliders,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { CLICK_COMPARISONS, getClickComparison } from '../engine/intentMetadata';
import { INTENT_DEFINITIONS } from '../engine/intents';
import type { UserRole } from '../engine/types';
import { getWidgetById, WIDGET_REGISTRY } from '../registry/widgetRegistry';
import { navigate } from '../router';

interface SectionMeta {
  id: string;
  label: string;
}

const SECTIONS: SectionMeta[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'problem', label: 'Problem' },
  { id: 'what-it-does', label: 'What it does' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'demo', label: 'Demo' },
  { id: 'proof', label: 'Proof' },
  { id: 'who-it-is-for', label: 'Who it is for' },
  { id: 'cta', label: 'Get started' },
];

const NAV_LINKS: { id: string; label: string }[] = [
  { id: 'problem', label: 'Problem' },
  { id: 'what-it-does', label: 'What it does' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'demo', label: 'Demo' },
  { id: 'proof', label: 'Proof' },
];

const EXPECTED_CAPABILITIES = [
  {
    title: 'Intent detection',
    line: 'Classifies natural-language operator goals and urgency cues into structured task intents.',
    icon: Sparkles,
    accent: 'var(--accent)',
  },
  {
    title: 'Dynamic UI generation',
    line: 'Rebuilds the workspace tree on the fly instead of routing between static pages.',
    icon: LayoutGrid,
    accent: 'var(--intent-settlement)',
  },
  {
    title: 'Component prioritization',
    line: 'Scores all 20 widgets against task relevance, urgency, device, and user feedback.',
    icon: Layers,
    accent: 'var(--intent-fraud)',
  },
  {
    title: 'Task-specific navigation',
    line: 'Synthesizes sequential workflow steps and contextual action controls per role.',
    icon: Compass,
    accent: 'var(--intent-revenue)',
  },
  {
    title: 'Real-time transformation',
    line: 'Morphs smoothly from dense overview to focused action flow as context shifts.',
    icon: Zap,
    accent: 'var(--intent-failures)',
  },
  {
    title: 'Feedback and adaptation',
    line: 'Captures pins, hides, and intent confirmations to tune future layouts locally.',
    icon: MessageSquareHeart,
    accent: 'var(--intent-refunds)',
  },
];

const PERSONA_TABS: {
  role: UserRole;
  label: string;
  summary: string;
  accent: string;
}[] = [
  {
    role: 'ops-engineer',
    label: 'Ops Engineer',
    summary: 'Prioritizes raw failed events, 5xx spikes, webhook queues, and acquirer traffic shifts.',
    accent: 'var(--intent-failures)',
  },
  {
    role: 'executive',
    label: 'Executive',
    summary: 'Surfaces SLA exposure, affected enterprise accounts, and revenue impact first.',
    accent: 'var(--intent-executive)',
  },
  {
    role: 'support-agent',
    label: 'Support Agent',
    summary: 'Centers merchant-facing decline causes, smart retries, and escalation actions.',
    accent: 'var(--intent-settlement)',
  },
];

const PREVIEW_TILES = Array.from({ length: 20 }, (_, i) => ({
  id: `tile-${i + 1}`,
  stepIndex: i < 4 ? i : -1,
}));

const FLOW_PREVIEW_STEPS = [
  { step: '01', title: 'Primary Triage', tone: 'var(--intent-failures)' },
  { step: '02', title: 'Root Cause', tone: 'var(--intent-fraud)' },
  { step: '03', title: 'Downstream Impact', tone: 'var(--intent-settlement)' },
  { step: '04', title: 'Resolve Action', tone: 'var(--intent-revenue)' },
];

export function LandingPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [morphToFlow, setMorphToFlow] = useState(true);
  const [activePersona, setActivePersona] = useState<UserRole>('ops-engineer');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');

  // Force light tokens outside hero while keeping explicit hero ink on section 1
  useEffect(() => {
    const html = document.documentElement;
    if (!prefersReducedMotion) {
      html.style.scrollBehavior = 'smooth';
      html.style.scrollSnapType = 'y proximity';
    }
    return () => {
      html.style.scrollBehavior = '';
      html.style.scrollSnapType = '';
    };
  }, [prefersReducedMotion]);

  // Animated hero preview loop (20 tiles <-> 4-step focused flow)
  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setMorphToFlow((prev) => !prev);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  // Track page scroll progress and active section for side dots
  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(ratio);

      const triggerY = window.scrollY + window.innerHeight * 0.35;
      let current = SECTIONS[0].id;
      for (const sec of SECTIONS) {
        const el = document.getElementById(`landing-${sec.id}`);
        if (el && el.offsetTop <= triggerY) {
          current = sec.id;
        }
      }
      setActiveSection(current);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`landing-${id}`);
    if (!el) return;
    el.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  // Read live proof metrics from existing engine/metadata without modifying them
  const proofMetrics = useMemo(() => {
    const intentCount = INTENT_DEFINITIONS.length;
    const signalCount = 7; // Query, Role, Device, Urgency, Accessibility, Screen space, Feedback
    const comparisonKeys = Object.keys(CLICK_COMPARISONS);
    const totalSaved = comparisonKeys.reduce(
      (sum, key) => sum + getClickComparison(key).clicksSaved,
      0,
    );
    const avgClicksSaved =
      comparisonKeys.length > 0 ? Math.round(totalSaved / comparisonKeys.length) : 0;

    return {
      intentCount,
      signalCount,
      avgClicksSaved,
      widgetCount: WIDGET_REGISTRY.length,
    };
  }, []);

  const failureIntent = useMemo(
    () =>
      INTENT_DEFINITIONS.find((def) => def.intent === 'investigate_failures') ??
      INTENT_DEFINITIONS[0],
    [],
  );

  const selectedPersonaSpec = failureIntent.roleVariations[activePersona];
  const selectedPersonaMeta =
    PERSONA_TABS.find((p) => p.role === activePersona) ?? PERSONA_TABS[0];

  const revealMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.18 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div
      className="min-h-screen overflow-x-clip font-sans"
      style={{
        backgroundColor: 'var(--canvas)',
        color: 'var(--text-light)',
      }}
    >
      {/* Thin top scroll-progress bar */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
      >
        <div
          className="h-full origin-left"
          style={{
            transform: `scaleX(${scrollProgress})`,
            background:
              'linear-gradient(90deg, var(--accent), var(--intent-settlement), var(--intent-revenue))',
          }}
        />
      </div>

      {/* Side navigation dots (desktop) */}
      <nav
        aria-label="Landing sections"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2.5 lg:flex"
      >
        {SECTIONS.map((sec) => {
          const active = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              title={sec.label}
              aria-label={`Jump to ${sec.label}`}
              className="group flex items-center justify-end gap-2"
            >
              <span
                className="pointer-events-none rounded px-2 py-0.5 font-mono text-[10px] opacity-0 transition-opacity group-hover:opacity-100"
                style={{
                  backgroundColor: 'var(--hero-ink)',
                  color: '#FFFFFF',
                }}
              >
                {sec.label}
              </span>
              <span
                className="block rounded-full transition-all"
                style={{
                  width: active ? '10px' : '7px',
                  height: active ? '10px' : '7px',
                  backgroundColor: active ? 'var(--accent)' : 'rgba(107, 112, 128, 0.45)',
                  boxShadow: active ? '0 0 0 3px rgba(91, 91, 240, 0.22)' : 'none',
                }}
              />
            </button>
          );
        })}
      </nav>

      {/* Sticky translucent navbar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(14, 16, 22, 0.86)',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          color: '#F2F3F7',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 4px 14px rgba(91, 91, 240, 0.4)',
              }}
            >
              <Zap className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-white">
              WebMorph
            </span>
          </button>

          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 sm:px-3.5 sm:text-sm"
              style={{ borderColor: 'rgba(255, 255, 255, 0.16)' }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:px-4 sm:text-sm"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <span>Open workspace</span>
              <ArrowRight className="hidden h-3.5 w-3.5 sm:inline" />
            </button>
          </div>
        </div>
      </header>

      {/* 1. HERO (dark #0E1016) */}
      <section
        id="landing-hero"
        className="snap-start border-b"
        style={{
          backgroundColor: 'var(--hero-ink)',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          color: '#F5F6FA',
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <motion.div {...revealMotion} className="min-w-0 lg:col-span-6">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em]"
              style={{
                borderColor: 'rgba(91, 91, 240, 0.45)',
                backgroundColor: 'rgba(91, 91, 240, 0.14)',
                color: '#C7C9FF',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              INTENT-DRIVEN INTERFACES
            </span>

            <h1 className="mt-6 text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[52px]">
              Interfaces that rebuild themselves around what you are trying to do.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Describe an operational goal once and WebMorph re-architects a static
              20-widget payments dashboard into a prioritized, step-by-step workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/app')}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 8px 24px rgba(91, 91, 240, 0.35)',
                }}
              >
                Open workspace
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10"
                style={{ borderColor: 'rgba(255, 255, 255, 0.18)' }}
              >
                See how it works
              </button>
            </div>
          </motion.div>

          {/* Animated Preview: 20 tiles morphing into a 4-step flow */}
          <motion.div {...revealMotion} className="min-w-0 lg:col-span-6">
            <div
              className="rounded-[14px] border p-4 sm:p-6"
              style={{
                backgroundColor: 'var(--sidebar)',
                borderColor: morphToFlow
                  ? 'rgba(91, 91, 240, 0.5)'
                  : 'rgba(255, 255, 255, 0.1)',
                boxShadow: morphToFlow
                  ? '0 0 0 1px rgba(91, 91, 240, 0.25), 0 24px 60px -16px rgba(91, 91, 240, 0.32)'
                  : 'var(--shadow-elevated)',
                transition: 'border-color 400ms ease, box-shadow 400ms ease',
              }}
            >
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: morphToFlow ? 'var(--accent)' : '#6B7080',
                    }}
                  />
                  {morphToFlow ? 'MORPHED · 4-STEP FLOW' : 'STATIC · 20-TILE GRID'}
                </div>
                <button
                  type="button"
                  onClick={() => setMorphToFlow((prev) => !prev)}
                  className="rounded-md border border-white/15 px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:bg-white/10"
                >
                  {morphToFlow ? 'Show 20-tile grid' : 'Morph to flow'}
                </button>
              </div>

              <LayoutGroup id="hero-morph-preview">
                {morphToFlow ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {FLOW_PREVIEW_STEPS.map((stepItem, idx) => (
                      <motion.div
                        key={`tile-${idx + 1}`}
                        layoutId={`tile-${idx + 1}`}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 260, damping: 24 }
                        }
                        className="rounded-xl border p-4"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.04)',
                          borderColor: 'rgba(91, 91, 240, 0.35)',
                          boxShadow: 'inset 0 2px 0 0 rgba(91, 91, 240, 0.45)',
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-mono text-[11px] font-semibold"
                            style={{ color: stepItem.tone }}
                          >
                            STEP {stepItem.step}
                          </span>
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: stepItem.tone }}
                          />
                        </div>
                        <div className="mt-3 text-sm font-semibold text-white">
                          {stepItem.title}
                        </div>
                        <div className="mt-2 h-2 w-3/4 rounded-full bg-white/10" />
                        <div className="mt-1.5 h-2 w-1/2 rounded-full bg-white/5" />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {PREVIEW_TILES.map((tile) => (
                      <motion.div
                        key={tile.id}
                        layoutId={tile.id}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 260, damping: 24 }
                        }
                        className="flex h-12 flex-col justify-between rounded-lg border p-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.03)',
                          borderColor: 'rgba(255, 255, 255, 0.08)',
                        }}
                      >
                        <span className="h-1.5 w-6 rounded-full bg-white/20" />
                        <span className="h-1.5 w-4 rounded-full bg-white/10" />
                      </motion.div>
                    ))}
                  </div>
                )}
              </LayoutGroup>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. THE PROBLEM */}
      <section
        id="landing-problem"
        aria-label="The Problem"
        className="snap-start scroll-mt-16 border-b py-16 md:py-24"
        style={{ borderColor: 'var(--border-light)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...revealMotion} className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted-light)]">
              01 · The Problem
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-light)] sm:text-4xl">
              Everyone gets the same 20 widgets.
            </h2>
            <p className="mt-3 text-base text-[var(--muted-light)]">
              Traditional consoles treat an outage responder, a CFO, and a support
              specialist like identical users with identical menus.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Static 20-widget grid */}
            <motion.div
              {...revealMotion}
              className="rounded-[14px] border p-6"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.12)',
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--muted-light)]">
                  Before · Static Dashboard
                </span>
                <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#D13B52]">
                  20 competing panels
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                {PREVIEW_TILES.map((t, i) => (
                  <div
                    key={t.id}
                    className="flex h-12 flex-col justify-between rounded-lg border p-2"
                    style={{
                      borderColor: 'var(--border-light)',
                      backgroundColor: 'var(--canvas)',
                    }}
                  >
                    <span className="font-mono text-[9px] text-[var(--muted-light)]">
                      W{String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="h-1.5 w-full rounded-full bg-slate-300/80" />
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm text-[var(--muted-light)]">
                High cognitive load: operators scan 20 unrelated charts and click through
                multiple sub-menus before reaching their first action.
              </p>
            </motion.div>

            {/* Focused 4-step flow */}
            <motion.div
              {...revealMotion}
              className="rounded-[14px] border p-6"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'rgba(91, 91, 240, 0.35)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.18), 0 12px 30px -14px rgba(91, 91, 240, 0.2)',
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  After · WebMorph Flow
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium"
                  style={{
                    backgroundColor: 'rgba(31, 166, 122, 0.12)',
                    color: '#15805D',
                  }}
                >
                  4 sequential steps
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FLOW_PREVIEW_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl border p-4"
                    style={{
                      borderColor: 'var(--border-light)',
                      backgroundColor: 'var(--canvas)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold text-white"
                        style={{ backgroundColor: item.tone }}
                      >
                        {item.step}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-light)]">
                        {item.title}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-4/5 rounded-full bg-slate-300/70" />
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm text-[var(--muted-light)]">
                Focused execution: 12–16 irrelevant panels fold away while the remaining
                panels arrange into your exact task workflow.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. WHAT IT DOES */}
      <section
        id="landing-what-it-does"
        className="snap-start scroll-mt-16 border-b py-16 md:py-24"
        style={{ borderColor: 'var(--border-light)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...revealMotion} className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted-light)]">
              02 · What It Does
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-light)] sm:text-4xl">
              Six capabilities engineered for adaptive interfaces.
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {EXPECTED_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <motion.div
                  key={cap.title}
                  {...revealMotion}
                  className="rounded-[14px] border p-6 transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--surface-light)',
                    borderColor: 'var(--border-light)',
                    boxShadow:
                      'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
                  }}
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: 'rgba(91, 91, 240, 0.08)',
                      color: cap.accent,
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[var(--text-light)]">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted-light)]">
                    {cap.line}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section
        id="landing-how-it-works"
        className="snap-start scroll-mt-16 border-b py-16 md:py-24"
        style={{ borderColor: 'var(--border-light)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...revealMotion} className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted-light)]">
              03 · How It Works
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-light)] sm:text-4xl">
              From raw goal to tailored workspace in four steps.
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Step 1 */}
            <motion.div
              {...revealMotion}
              className="flex flex-col justify-between rounded-[14px] border p-6"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
              }}
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                  STEP 01
                </span>
                <h3 className="mt-2 text-lg font-semibold text-[var(--text-light)]">
                  Describe the goal
                </h3>
                <p className="mt-1.5 text-sm text-[var(--muted-light)]">
                  Type or speak an operational task in plain English.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mt-5 rounded-xl border p-3 font-mono text-[11px]"
                style={{
                  borderColor: 'var(--border-light)',
                  backgroundColor: 'var(--canvas)',
                }}
              >
                <div className="flex items-center gap-2 text-[var(--text-light)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                  <span>&quot;investigate 5xx failures&quot;</span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <span className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] text-[var(--accent)]">
                    intent: failures
                  </span>
                  <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] text-[#D13B52]">
                    high
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              {...revealMotion}
              className="flex flex-col justify-between rounded-[14px] border p-6"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
              }}
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--intent-fraud)]">
                  STEP 02
                </span>
                <h3 className="mt-2 text-lg font-semibold text-[var(--text-light)]">
                  Read the context
                </h3>
                <p className="mt-1.5 text-sm text-[var(--muted-light)]">
                  Fuse role, device viewport, urgency, and accessibility cues.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mt-5 rounded-xl border p-3"
                style={{
                  borderColor: 'var(--border-light)',
                  backgroundColor: 'var(--canvas)',
                }}
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--muted-light)]">
                  <span>ROLE</span>
                  <span className="text-[var(--text-light)]">Ops Engineer</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--muted-light)]">
                  <span>URGENCY</span>
                  <span className="text-[#D13B52]">High SLA</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--muted-light)]">
                  <span>VIEWPORT</span>
                  <span className="text-[var(--text-light)]">Wide · 1280px</span>
                </div>
              </div>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              {...revealMotion}
              className="flex flex-col justify-between rounded-[14px] border p-6"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
              }}
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--intent-settlement)]">
                  STEP 03
                </span>
                <h3 className="mt-2 text-lg font-semibold text-[var(--text-light)]">
                  Generate the layout
                </h3>
                <p className="mt-1.5 text-sm text-[var(--muted-light)]">
                  Build a typed LayoutSpec with flow, secondary, and hidden tiers.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mt-5 rounded-xl border p-3"
                style={{
                  borderColor: 'var(--border-light)',
                  backgroundColor: 'var(--canvas)',
                }}
              >
                <svg viewBox="0 0 180 56" className="h-14 w-full" fill="none">
                  <rect
                    x="2"
                    y="4"
                    width="34"
                    height="48"
                    rx="5"
                    fill="#11131C"
                  />
                  <rect
                    x="42"
                    y="4"
                    width="64"
                    height="22"
                    rx="5"
                    fill="rgba(91,91,240,0.2)"
                    stroke="#5B5BF0"
                  />
                  <rect
                    x="112"
                    y="4"
                    width="64"
                    height="22"
                    rx="5"
                    fill="rgba(27,166,201,0.16)"
                    stroke="#1BA6C9"
                  />
                  <rect
                    x="42"
                    y="31"
                    width="134"
                    height="21"
                    rx="5"
                    fill="#FFFFFF"
                    stroke="#E7E5DE"
                  />
                </svg>
              </div>
            </motion.div>

            {/* Step 4 */}
            <motion.div
              {...revealMotion}
              className="flex flex-col justify-between rounded-[14px] border p-6"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
              }}
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--intent-revenue)]">
                  STEP 04
                </span>
                <h3 className="mt-2 text-lg font-semibold text-[var(--text-light)]">
                  Learn from feedback
                </h3>
                <p className="mt-1.5 text-sm text-[var(--muted-light)]">
                  Pins, hides, and intent confirmations adjust future widget scores.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mt-5 rounded-xl border p-3 font-mono text-[10px]"
                style={{
                  borderColor: 'var(--border-light)',
                  backgroundColor: 'var(--canvas)',
                }}
              >
                <div className="flex items-center justify-between text-[var(--text-light)]">
                  <span>Pin widget</span>
                  <span className="text-[#15805D]">+0.25</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full w-3/4 rounded-full"
                    style={{ backgroundColor: 'var(--intent-revenue)' }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[var(--muted-light)]">
                  <span>Hide noise</span>
                  <span>-0.30</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. LIVE DEMONSTRATION */}
      <section
        id="landing-demo"
        className="snap-start scroll-mt-16 border-b py-16 md:py-24"
        style={{ borderColor: 'var(--border-light)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...revealMotion}
            className="rounded-[14px] border p-8 text-center sm:p-12"
            style={{
              backgroundColor: 'var(--hero-ink)',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              color: '#F5F6FA',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-300">
              <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
              04 · Live Demonstration
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Watch one command rebuild an entire payments workspace.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Launch the interactive workspace to test scripted Presenter Mode, trigger a
              simulated 5xx incident, or type your own operational goals.
            </p>
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => navigate('/app')}
                className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 8px 24px rgba(91, 91, 240, 0.4)',
                }}
              >
                <Play className="h-4 w-4 fill-current" />
                Play demo
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. PROOF */}
      <section
        id="landing-proof"
        className="snap-start scroll-mt-16 border-b py-16 md:py-24"
        style={{ borderColor: 'var(--border-light)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...revealMotion} className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted-light)]">
              05 · Proof
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-light)] sm:text-4xl">
              Measured directly from the WebMorph layout engine.
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <motion.div
              {...revealMotion}
              className="rounded-[14px] border p-6 sm:p-8"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
              }}
            >
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted-light)]">
                Intents Supported
              </p>
              <p className="mt-3 font-mono text-4xl font-bold tabular-nums text-[var(--text-light)] sm:text-5xl">
                {proofMetrics.intentCount}
              </p>
              <p className="mt-2 text-sm text-[var(--muted-light)]">
                Task-specific workflows compiled across {proofMetrics.widgetCount}{' '}
                registered payments-ops widgets.
              </p>
            </motion.div>

            <motion.div
              {...revealMotion}
              className="rounded-[14px] border p-6 sm:p-8"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
              }}
            >
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted-light)]">
                Signals Used
              </p>
              <p className="mt-3 font-mono text-4xl font-bold tabular-nums text-[var(--text-light)] sm:text-5xl">
                {proofMetrics.signalCount}
              </p>
              <p className="mt-2 text-sm text-[var(--muted-light)]">
                Query intent, role, device, urgency, accessibility, viewport tier, and
                persistent feedback.
              </p>
            </motion.div>

            <motion.div
              {...revealMotion}
              className="rounded-[14px] border p-6 sm:p-8"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
                boxShadow:
                  'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
              }}
            >
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted-light)]">
                Avg Clicks Saved / Task
              </p>
              <p className="mt-3 font-mono text-4xl font-bold tabular-nums text-[var(--accent)] sm:text-5xl">
                {proofMetrics.avgClicksSaved}
              </p>
              <p className="mt-2 text-sm text-[var(--muted-light)]">
                Computed from static vs. morphed click-path baselines across all{' '}
                {proofMetrics.intentCount} operational tasks.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. WHO IT IS FOR */}
      <section
        id="landing-who-it-is-for"
        className="snap-start scroll-mt-16 border-b py-16 md:py-24"
        style={{ borderColor: 'var(--border-light)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...revealMotion} className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted-light)]">
                06 · Who It Is For
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-light)] sm:text-4xl">
                Same goal. Different role, different interface.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Persona layouts"
              className="inline-flex flex-wrap gap-1.5 rounded-xl border p-1.5"
              style={{
                backgroundColor: 'var(--surface-light)',
                borderColor: 'var(--border-light)',
              }}
            >
              {PERSONA_TABS.map((tab) => {
                const selected = tab.role === activePersona;
                return (
                  <button
                    key={tab.role}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActivePersona(tab.role)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm"
                    style={{
                      backgroundColor: selected ? 'var(--hero-ink)' : 'transparent',
                      color: selected ? '#FFFFFF' : 'var(--muted-light)',
                    }}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            {...revealMotion}
            className="mt-8 rounded-[14px] border p-6 sm:p-8"
            style={{
              backgroundColor: 'var(--surface-light)',
              borderColor: 'var(--border-light)',
              boxShadow:
                'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 10px 26px -14px rgba(20, 22, 31, 0.1)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-light)' }}>
              <div>
                <p className="font-mono text-xs text-[var(--muted-light)]">
                  SHARED GOAL · &quot;{failureIntent.label}&quot;
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--text-light)]">
                  {selectedPersonaMeta.summary}
                </p>
              </div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: 'rgba(91, 91, 240, 0.1)',
                  color: 'var(--accent)',
                }}
              >
                <Sliders className="h-3.5 w-3.5" />
                Density: {selectedPersonaSpec.density ?? 'focused'}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {selectedPersonaSpec.flow.map((widgetId, idx) => {
                const widget = getWidgetById(widgetId);
                return (
                  <div
                    key={widgetId}
                    className="rounded-xl border p-4"
                    style={{
                      borderColor: 'var(--border-light)',
                      backgroundColor: 'var(--canvas)',
                    }}
                  >
                    <span
                      className="font-mono text-[10px] font-semibold uppercase"
                      style={{ color: selectedPersonaMeta.accent }}
                    >
                      Step {idx + 1} · {selectedPersonaSpec.navigation[idx] ?? 'Focus'}
                    </span>
                    <h3 className="mt-1.5 text-sm font-semibold text-[var(--text-light)]">
                      {widget?.title ?? widgetId}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted-light)]">
                      {widget?.subtitle ?? 'Focused workflow panel'}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted-light)]">
                Active Controls:
              </span>
              {selectedPersonaSpec.controls.map((ctrl) => (
                <span
                  key={ctrl}
                  className="rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text-light)]"
                  style={{
                    borderColor: 'var(--border-light)',
                    backgroundColor: 'var(--canvas)',
                  }}
                >
                  {ctrl}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. FINAL CTA & FOOTER */}
      <section id="landing-cta" className="snap-start py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...revealMotion}
            className="flex flex-col items-start justify-between gap-6 rounded-[14px] border p-8 sm:p-10 lg:flex-row lg:items-center"
            style={{
              backgroundColor: 'var(--surface-light)',
              borderColor: 'var(--border-light)',
              boxShadow:
                'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 12px 30px -14px rgba(20, 22, 31, 0.12)',
            }}
          >
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-light)] sm:text-3xl">
                Ready to see an interface adapt around your goal?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[var(--muted-light)] sm:text-base">
                Open the live payments-operations workspace or start from the demo sign-in
                flow.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="rounded-lg border px-4 py-2.5 text-sm font-medium text-[var(--text-light)] transition-colors hover:bg-black/5"
                style={{ borderColor: 'var(--border-light)' }}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => navigate('/app')}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Open workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          <footer
            className="mt-10 flex flex-col justify-between gap-3 border-t pt-6 text-xs text-[var(--muted-light)] sm:flex-row sm:items-center"
            style={{ borderColor: 'var(--border-light)' }}
          >
            <p>
              <strong className="font-semibold text-[var(--text-light)]">
                Honest limits:
              </strong>{' '}
              mock telemetry data, rule-based intent engine (with optional Gemini
              fallback), and demo login flow.
            </p>
            <p className="shrink-0 font-mono text-[11px] font-medium text-[var(--text-light)]">
              SNH-WD-02 · WebMorph
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
