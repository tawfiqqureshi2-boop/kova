import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS } from '../data/projects';
import { CLIENT_QUOTES } from '../data/results';
import { PROCESS_STEPS } from '../data/process';
import { KovaMark } from './KovaMark';

interface PreloaderProps {
  onComplete: () => void;
}

const PRELOAD_IMAGES = Array.from(
  new Set([
    ...PROJECTS.map((p) => p.cover),
    ...CLIENT_QUOTES.map((q) => q.avatar),
    ...PROCESS_STEPS.map((s) => s.image),
  ]),
);

const TOTAL_TASKS = PRELOAD_IMAGES.length + 1; // all images + document.fonts
const MIN_DURATION_MS = 480;
const SAFETY_TIMEOUT_MS = 3200;

export function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [loadedCount, setLoadedCount] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false;
    let finished = false;
    const startedAt = performance.now();
    let completed = 0;

    const bump = () => {
      if (cancelled) return;
      completed += 1;
      setLoadedCount(Math.min(TOTAL_TASKS, completed));
      setProgress(Math.min(100, Math.round((completed / TOTAL_TASKS) * 100)));
    };

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      setLoadedCount(TOTAL_TASKS);
      setProgress(100);

      if (prefersReduced) {
        setVisible(false);
        onComplete();
        return;
      }

      const elapsed = performance.now() - startedAt;
      const wait = Math.max(0, MIN_DURATION_MS - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        setVisible(false);
        onComplete();
      }, wait + 140);
    };

    if (prefersReduced) {
      finish();
    }

    const safetyTimer = window.setTimeout(finish, SAFETY_TIMEOUT_MS);

    const fontTask =
      'fonts' in document
        ? document.fonts.ready.catch(() => undefined).then(bump)
        : Promise.resolve().then(bump);

    const imageTasks = PRELOAD_IMAGES.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          const done = () => {
            bump();
            resolve();
          };
          img.onload = () => {
            if (typeof img.decode === 'function') {
              img.decode().catch(() => undefined).finally(done);
            } else {
              done();
            }
          };
          img.onerror = done;
          img.src = src;
        }),
    );

    Promise.all([fontTask, ...imageTasks]).then(finish);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading KOVA"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[150] flex h-[100svh] items-center justify-center bg-[#141414]"
        >
          <div className="flex flex-col items-center gap-6 px-6">
            <div className="flex items-center gap-3 text-[#FFFFFF]">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#96314A] text-[#FFFFFF]">
                <KovaMark size={20} />
              </span>
              <span className="font-display text-[20px] font-bold tracking-[-0.02em]">
                KOVA
              </span>
            </div>

            <div className="h-[2px] w-[220px] overflow-hidden bg-white/12">
              <div
                className="h-full w-full origin-left bg-[#96314A] transition-transform duration-200 ease-out"
                style={{
                  transform: `scaleX(${Math.max(0.05, progress / 100)})`,
                }}
              />
            </div>

            <div className="flex w-[220px] items-center justify-between font-mono text-[11px] font-medium tabular-nums">
              <span className="text-white/56">
                {String(loadedCount).padStart(2, '0')} / {String(TOTAL_TASKS).padStart(2, '0')}
              </span>
              <span className="text-[#FFFFFF]">{String(progress).padStart(2, '0')}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
