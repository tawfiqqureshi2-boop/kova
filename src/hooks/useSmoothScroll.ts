import { useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollToOptions {
  offset?: number;
  duration?: number;
}

let activeLenis: Lenis | null = null;
let pendingScrollRaf = 0;

function resolveTargetY(target: string | number, offset: number): number | null {
  if (typeof target === 'number') {
    return Math.max(0, target + offset);
  }

  if (target === '#top' || target === '#') {
    return Math.max(0, offset);
  }

  const el = document.querySelector<HTMLElement>(target);
  if (!el) return null;

  // If GSAP ScrollTrigger pins this element (e.g. #process), target its pin start
  // rather than its fixed/translated viewport rect (which drifts when inside or below).
  const pinnedTrigger = ScrollTrigger.getAll().find(
    (st) => st.pin === el || (st.trigger === el && Boolean(st.pin)),
  );
  if (pinnedTrigger && Number.isFinite(pinnedTrigger.start)) {
    return Math.max(0, pinnedTrigger.start + offset);
  }

  const anchorEl =
    el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
  const rect = anchorEl.getBoundingClientRect();
  return Math.max(0, rect.top + window.scrollY + offset);
}

export function scrollToPosition(target: string | number, options: ScrollToOptions = {}) {
  const { offset = 0, duration = 1.05 } = options;

  if (pendingScrollRaf) {
    window.cancelAnimationFrame(pendingScrollRaf);
    pendingScrollRaf = 0;
  }

  const execute = (force: boolean) => {
    if (activeLenis) {
      activeLenis.resize();
      const targetY = resolveTargetY(target, offset);
      if (targetY === null) return;
      activeLenis.scrollTo(targetY, {
        duration,
        immediate: duration === 0,
        force,
        onComplete: () => {
          ScrollTrigger.update();
        },
      });
      return;
    }

    const targetY = resolveTargetY(target, offset);
    if (targetY === null) return;
    const behavior: ScrollBehavior = duration === 0 ? 'auto' : 'smooth';
    window.scrollTo({ top: targetY, behavior });
  };

  const isLocked =
    Boolean(activeLenis?.isStopped) ||
    document.documentElement.style.overflow === 'hidden' ||
    document.body.style.overflow === 'hidden';

  if (isLocked) {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (activeLenis) {
      activeLenis.start();
    }
    pendingScrollRaf = window.requestAnimationFrame(() => {
      pendingScrollRaf = 0;
      execute(true);
    });
    return;
  }

  execute(false);
}

export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    let disposed = false;
    let refreshRafId = 0;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const refreshReduced = () => {
        if (disposed) return;
        window.cancelAnimationFrame(refreshRafId);
        refreshRafId = window.requestAnimationFrame(() => {
          if (disposed) return;
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });
      };

      if ('fonts' in document) {
        document.fonts.ready.then(refreshReduced);
      }
      if (document.readyState === 'complete') {
        refreshReduced();
      } else {
        window.addEventListener('load', refreshReduced, { once: true });
      }

      return () => {
        disposed = true;
        window.cancelAnimationFrame(refreshRafId);
        window.removeEventListener('load', refreshReduced);
      };
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.25,
      prevent: (node) => Boolean(node.closest('[data-lenis-prevent]')),
    });

    lenisRef.current = lenis;
    activeLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onRefresh = () => {
      lenis.resize();
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const refresh = () => {
      if (disposed) return;
      window.cancelAnimationFrame(refreshRafId);
      refreshRafId = window.requestAnimationFrame(() => {
        if (disposed) return;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    };

    if ('fonts' in document) {
      document.fonts.ready.then(refresh);
    }
    if (document.readyState === 'complete') {
      refresh();
    } else {
      window.addEventListener('load', refresh, { once: true });
    }

    const pendingImages = Array.from(document.images).filter((img) => !img.complete);
    pendingImages.forEach((img) => {
      img.addEventListener('load', refresh, { once: true });
      img.addEventListener('error', refresh, { once: true });
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(refreshRafId);
      if (pendingScrollRaf) {
        window.cancelAnimationFrame(pendingScrollRaf);
        pendingScrollRaf = 0;
      }
      window.removeEventListener('load', refresh);
      pendingImages.forEach((img) => {
        img.removeEventListener('load', refresh);
        img.removeEventListener('error', refresh);
      });
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      lenis.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);

  const scrollTo = useCallback((target: string | number, options?: ScrollToOptions) => {
    scrollToPosition(target, options);
  }, []);

  const setLocked = useCallback((locked: boolean) => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    document.documentElement.style.overflow = locked ? 'hidden' : '';
    document.body.style.overflow = locked ? 'hidden' : '';
  }, []);

  return { scrollTo, setLocked };
}
