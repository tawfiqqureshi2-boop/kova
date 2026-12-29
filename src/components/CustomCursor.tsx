import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || prefersReduced || !dotRef.current || !ringRef.current || !labelRef.current) {
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;

    document.documentElement.classList.add('has-custom-cursor');

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

    const setDotX = gsap.quickSetter(dot, 'x', 'px');
    const setDotY = gsap.quickSetter(dot, 'y', 'px');
    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.2, ease: 'power3.out' });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.2, ease: 'power3.out' });

    let visible = false;
    let currentState: 'idle' | 'interactive' | 'pill' | 'text' = 'idle';

    const handleMove = (e: MouseEvent) => {
      if (!visible) {
        visible = true;
        gsap.set(ring, { x: e.clientX, y: e.clientY });
        gsap.to([dot, ring], { opacity: 1, duration: 0.18, ease: 'power2.out' });
      }

      setDotX(e.clientX);
      setDotY(e.clientY);
      moveRingX(e.clientX);
      moveRingY(e.clientY);

      const rawTarget = e.target as HTMLElement | null;
      const inTextInput = Boolean(rawTarget?.closest('input[type="text"], input[type="email"], textarea'));

      if (inTextInput) {
        if (currentState !== 'text') {
          currentState = 'text';
          label.textContent = '';
          gsap.to([dot, ring], { opacity: 0, duration: 0.14, ease: 'power2.out' });
        }
        return;
      }

      const cursorZone = rawTarget?.closest<HTMLElement>('[data-cursor]');
      const cursorText = cursorZone?.getAttribute('data-cursor') ?? '';

      if (cursorText) {
        if (currentState !== 'pill' || label.textContent !== cursorText) {
          currentState = 'pill';
          label.textContent = cursorText;
          gsap.to(dot, { opacity: 0, scale: 0.3, duration: 0.14 });
          gsap.to(ring, {
            opacity: 1,
            width: 78,
            height: 32,
            borderRadius: 999,
            backgroundColor: '#96314A',
            borderColor: 'rgba(255, 255, 255, 0.32)',
            duration: 0.2,
            ease: 'power3.out',
          });
        }
        return;
      }

      const clickable = rawTarget?.closest('a, button, [role="tab"], summary');
      if (clickable) {
        if (currentState !== 'interactive') {
          currentState = 'interactive';
          label.textContent = '';
          gsap.to(dot, { opacity: 1, scale: 1, duration: 0.14 });
          gsap.to(ring, {
            opacity: 1,
            width: 40,
            height: 40,
            borderRadius: 999,
            backgroundColor: 'rgba(150, 49, 74, 0.18)',
            borderColor: 'rgba(150, 49, 74, 0.85)',
            duration: 0.18,
            ease: 'power3.out',
          });
        }
        return;
      }

      if (currentState !== 'idle') {
        currentState = 'idle';
        label.textContent = '';
        gsap.to(dot, { opacity: 1, scale: 1, duration: 0.14 });
        gsap.to(ring, {
          opacity: 1,
          width: 26,
          height: 26,
          borderRadius: 999,
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          borderColor: 'rgba(255, 255, 255, 0.42)',
          duration: 0.18,
          ease: 'power3.out',
        });
      }
    };

    const handleDown = () => {
      if (!visible || currentState === 'text') return;
      gsap.to(ring, { scale: 0.85, duration: 0.1, ease: 'power2.out' });
      gsap.to(dot, { scale: 1.4, duration: 0.1, ease: 'power2.out' });
    };

    const handleUp = () => {
      if (!visible || currentState === 'text') return;
      gsap.to(ring, { scale: 1, duration: 0.18, ease: 'power2.out' });
      gsap.to(dot, { scale: currentState === 'pill' ? 0.3 : 1, duration: 0.18, ease: 'power2.out' });
    };

    const handleLeave = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.16 });
    };

    document.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mousedown', handleDown, { passive: true });
    document.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mousedown', handleDown);
      document.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="kova-cursor pointer-events-none fixed left-0 top-0 z-[201] hidden h-[6px] w-[6px] rounded-full bg-[#FFFFFF] md:block"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="kova-cursor pointer-events-none fixed left-0 top-0 z-[200] hidden h-[26px] w-[26px] items-center justify-center rounded-full border border-white/40 bg-white/[0.03] md:flex"
      >
        <span
          ref={labelRef}
          className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF] whitespace-nowrap"
        />
      </div>
    </>
  );
}
