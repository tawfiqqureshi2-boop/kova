import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { gsap } from 'gsap';
import { ArrowUpRight } from '@phosphor-icons/react';
import { SERVICES } from '../data/services';
import { SITE } from '../data/site';

interface ServicesSectionProps {
  onSelectScope: (scopeId: string) => void;
  onStartProject: () => void;
}

const PREVIEW_W = 268;
const PREVIEW_H = 204;

function getPreviewCoords(clientX: number, clientY: number) {
  const maxX = Math.max(16, window.innerWidth - PREVIEW_W - 24);
  const maxY = Math.max(16, window.innerHeight - PREVIEW_H - 24);
  return {
    x: Math.min(maxX, Math.max(16, clientX + 28)),
    y: Math.min(maxY, Math.max(88, clientY - 96)),
  };
}

export function ServicesSection({ onSelectScope, onStartProject }: ServicesSectionProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);
  const reducedMotionRef = useRef(false);

  const setHovered = useCallback((id: string | null) => {
    if (hoveredIdRef.current === id) return;
    hoveredIdRef.current = id;
    setHoveredId(id);
  }, []);

  const clearHover = useCallback(() => {
    if (hoveredIdRef.current === null) return;
    hoveredIdRef.current = null;
    setHoveredId(null);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedMotionRef.current = prefersReduced;
    const el = previewRef.current;
    if (!el || prefersReduced) return;

    gsap.set(el, { opacity: 0, scale: 0.94, xPercent: 0, yPercent: 0 });
    xToRef.current = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
    yToRef.current = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });

    return () => {
      gsap.killTweensOf(el);
    };
  }, []);

  useEffect(() => {
    const onScrollOrWheel = () => {
      if (hoveredIdRef.current !== null) {
        clearHover();
      }
    };

    window.addEventListener('scroll', onScrollOrWheel, { passive: true });
    window.addEventListener('wheel', onScrollOrWheel, { passive: true });
    window.addEventListener('touchstart', onScrollOrWheel, { passive: true });
    window.addEventListener('blur', onScrollOrWheel);

    const section = sectionRef.current;
    let io: IntersectionObserver | null = null;
    if (section && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting && hoveredIdRef.current !== null) {
            clearHover();
          }
        },
        { threshold: 0 },
      );
      io.observe(section);
    }

    return () => {
      window.removeEventListener('scroll', onScrollOrWheel);
      window.removeEventListener('wheel', onScrollOrWheel);
      window.removeEventListener('touchstart', onScrollOrWheel);
      window.removeEventListener('blur', onScrollOrWheel);
      io?.disconnect();
    };
  }, [clearHover]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el || reducedMotionRef.current) return;

    if (hoveredId) {
      gsap.to(el, {
        opacity: 1,
        scale: 1,
        duration: 0.22,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    } else {
      gsap.to(el, {
        opacity: 0,
        scale: 0.94,
        duration: 0.18,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }, [hoveredId]);

  const handleRowMouseEnter = (id: string, e: React.MouseEvent<HTMLElement>) => {
    const el = previewRef.current;
    if (!reducedMotionRef.current && el) {
      const { x, y } = getPreviewCoords(e.clientX, e.clientY);
      if (hoveredIdRef.current === null) {
        gsap.set(el, { x, y });
        xToRef.current?.(x, x);
        yToRef.current?.(y, y);
      } else {
        xToRef.current?.(x);
        yToRef.current?.(y);
      }
    }
    setHovered(id);
  };

  const handleListMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current || !xToRef.current || !yToRef.current) return;
    const { x, y } = getPreviewCoords(e.clientX, e.clientY);
    xToRef.current(x);
    yToRef.current(y);
  };

  const activeService = SERVICES.find((s) => s.id === hoveredId) ?? SERVICES[0];

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative overflow-x-clip border-t border-white/10 bg-[#141414] py-24 md:py-36"
    >
      {/* Floating Desktop Hover Preview Window (Pic 2) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="shadow-panel pointer-events-none fixed top-0 left-0 z-[70] hidden w-[268px] overflow-hidden rounded-[10px] border border-white/18 bg-[#1D1D1D] opacity-0 lg:block"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#242424]">
          {SERVICES.map((service) => {
            const isActive = service.id === activeService.id;
            return (
              <img
                key={service.id}
                src={service.previewImage}
                alt=""
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ease-out ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/10 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#96314A]" />
            <span className="truncate font-mono text-[11.5px] leading-none font-medium text-[#FFFFFF]">
              {activeService.previewLabel}
            </span>
          </div>
          <span className="font-mono text-[11px] leading-none text-white/52 tabular-nums">
            {activeService.index}
          </span>
        </div>
      </div>

      <div className="shell">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start"
          >
            <h2 className="display-safe font-display text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#FFFFFF]">
              What we build
            </h2>
            <p className="mt-4 max-w-[34ch] font-sans text-[15px] leading-[1.6] text-white/74 md:text-[16px]">
              Focused design and frontend engineering for teams that need their site or product to pull its weight in sales calls.
            </p>
            <button
              type="button"
              onClick={() => {
                clearHover();
                onStartProject();
              }}
              className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:border-[#96314A] hover:bg-[#96314A] active:scale-[0.98]"
            >
              <span>{SITE.primaryCta}</span>
              <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
            </button>
          </motion.div>

          {/* Right Hairline Service Rows */}
          <div
            onMouseMove={handleListMouseMove}
            onMouseLeave={clearHover}
            className="border-t border-white/10 lg:col-span-8"
          >
            {SERVICES.map((service, idx) => (
              <motion.article
                key={service.id}
                onMouseEnter={(e) => handleRowMouseEnter(service.id, e)}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group grid grid-cols-1 gap-6 border-b border-white/10 py-8 transition-colors hover:border-white/25 sm:grid-cols-12 md:py-10"
              >
                <div className="font-mono text-[13px] font-medium text-white/55 tabular-nums transition-colors group-hover:text-[#F0A8B9] sm:col-span-2 sm:pt-1">
                  {service.index}
                </div>

                <div className="sm:col-span-7">
                  <h3 className="display-safe font-display text-[clamp(1.4rem,2.3vw,1.9rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 max-w-[46ch] font-sans text-[15px] leading-[1.6] text-white/74">
                    {service.description}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2.5">
                    {service.deliverables.map((d) => (
                      <li
                        key={d}
                        className="rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11.5px] leading-none text-white/74"
                      >
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-start sm:col-span-3 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      clearHover();
                      onSelectScope(service.id);
                    }}
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-white/18 px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:border-[#96314A] hover:bg-[#96314A] active:scale-[0.98]"
                  >
                    <span>Scope this</span>
                    <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
