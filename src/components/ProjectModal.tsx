import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from '@phosphor-icons/react';
import type { ProjectItem } from '../data/projects';
import { SITE } from '../data/site';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onStartSimilar: (scopeId: string) => void;
}

export function ProjectModal({ project, onClose, onStartSimilar }: ProjectModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    const panel = panelRef.current;
    if (panel) {
      panel.scrollTop = 0;
      panel.focus({ preventScroll: true });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[90] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-title"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close case study"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141414]/82 backdrop-blur-sm"
          />

          {/* Slide-over Case Study Panel */}
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="kova-scroll shadow-panel relative z-10 flex h-[100svh] max-h-[100svh] w-full max-w-[740px] flex-col overflow-y-auto overscroll-contain border-l border-white/12 bg-[#1D1D1D]"
          >
            {/* Top Bar */}
            <div className="sticky top-0 z-20 flex h-[64px] shrink-0 items-center justify-between border-b border-white/10 bg-[#1D1D1D]/95 px-5 backdrop-blur-md sm:px-8">
              <div className="flex items-center gap-3 font-mono text-[12px] text-white/70">
                <span className="tabular-nums text-[#F0A8B9]">CASE {project.index}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.year}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/16 bg-white/[0.04] text-[#FFFFFF] transition-colors hover:border-white/35 hover:bg-white/[0.08]"
              >
                <X size={18} weight="regular" aria-hidden="true" />
              </button>
            </div>

            {/* Cover Plate */}
            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#141414]">
              <img
                src={project.cover}
                alt={project.coverAlt}
                className="h-full w-full object-cover object-center"
              />
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col gap-8 p-6 sm:p-8">
              <div>
                <p className="font-mono text-[12px] text-white/62">
                  {project.clientType} · {project.industry}
                </p>
                <h2
                  id="dossier-title"
                  className="display-safe mt-2 font-display text-[clamp(1.9rem,3.6vw,2.65rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#FFFFFF]"
                >
                  {project.title}
                </h2>
                <p className="mt-4 max-w-[58ch] font-sans text-[16px] leading-[1.6] text-white/78">
                  {project.summary}
                </p>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-1 gap-5 border-y border-white/10 py-6 sm:grid-cols-2">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="font-display text-[32px] font-medium leading-none tracking-[-0.025em] text-[#FFFFFF] tabular-nums">
                      {m.value}
                    </div>
                    <div className="mt-2 font-sans text-[14px] text-white/68">{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Challenge / Execution */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="font-mono text-[12px] font-medium text-[#FFFFFF]">
                    The challenge
                  </h3>
                  <p className="mt-2 font-sans text-[15px] leading-[1.6] text-white/76">
                    {project.challenge}
                  </p>
                </div>
                <div>
                  <h3 className="font-mono text-[12px] font-medium text-[#FFFFFF]">
                    What we built
                  </h3>
                  <p className="mt-2 font-sans text-[15px] leading-[1.6] text-white/76">
                    {project.execution}
                  </p>
                </div>
              </div>

              {/* Deliverables */}
              <div>
                <h3 className="font-mono text-[12px] font-medium text-[#FFFFFF]">
                  Deliverables
                </h3>
                <ul className="mt-3.5 flex flex-wrap gap-2.5">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-white/14 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11.5px] leading-none text-white/85"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer Actions */}
              <div className="mt-auto flex flex-wrap items-center gap-3.5 border-t border-white/10 pt-6 pb-[max(12px,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={() => onStartSimilar(project.scopeId)}
                  className="shadow-accent inline-flex min-h-[48px] flex-1 shrink-0 items-center justify-center gap-2.5 rounded-full border border-white/15 bg-[#96314A] px-6 py-2.5 font-sans text-[14px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:bg-[#AD3B57] active:scale-[0.98] sm:px-7 md:text-[15px]"
                >
                  <span>{SITE.primaryCta}</span>
                  <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                </button>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2.5 rounded-full border border-white/22 px-6 py-2.5 font-sans text-[14px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:border-white/40 hover:bg-white/[0.06] active:scale-[0.98] sm:px-7 md:text-[15px]"
                >
                  <span>Open live site</span>
                  <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
