import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CLIENT_QUOTES, RESULT_METRICS } from '../data/results';

gsap.registerPlugin(ScrollTrigger);

export function ResultsSection() {
  const railRef = useRef<HTMLDivElement>(null);
  const numberRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      RESULT_METRICS.forEach((m, i) => {
        const el = numberRefs.current[i];
        if (el) el.textContent = `${m.prefix}${m.target.toFixed(m.decimals)}${m.suffix}`;
      });
      return;
    }

    const ctx = gsap.context(() => {
      RESULT_METRICS.forEach((m, i) => {
        const el = numberRefs.current[i];
        if (el) el.textContent = `${m.prefix}${(0).toFixed(m.decimals)}${m.suffix}`;
      });

      const counters = RESULT_METRICS.map((m) => ({ value: 0, meta: m }));

      ScrollTrigger.create({
        trigger: rail,
        start: 'top 84%',
        once: true,
        invalidateOnRefresh: true,
        onEnter: () => {
          counters.forEach((item, i) => {
            const el = numberRefs.current[i];
            if (!el) return;
            gsap.to(item, {
              value: item.meta.target,
              duration: 1.75,
              delay: i * 0.1,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = `${item.meta.prefix}${item.value.toFixed(item.meta.decimals)}${item.meta.suffix}`;
              },
              onComplete: () => {
                el.textContent = `${item.meta.prefix}${item.meta.target.toFixed(item.meta.decimals)}${item.meta.suffix}`;
              },
            });
          });
        },
      });
    }, rail);

    return () => ctx.revert();
  }, []);

  // Duplicate seamlessly so translate3d(-50%) loops with zero seam
  const marqueeItems = [...CLIENT_QUOTES, ...CLIENT_QUOTES];

  return (
    <section
      id="results"
      className="relative overflow-x-clip border-t border-white/10 bg-[#191919] py-24 md:py-36"
    >
      <div className="shell">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="display-safe font-display text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#FFFFFF]">
            Measured outcomes
          </h2>
          <p className="mt-3 max-w-[46ch] font-sans text-[15px] leading-[1.55] text-white/74 md:text-[17px]">
            Numbers tracked with client teams after their new site or product went live.
          </p>
        </motion.div>

        {/* 4-Column Metric Rail */}
        <div
          ref={railRef}
          className="mt-14 grid grid-cols-1 divide-y divide-white/10 border-y border-white/10 sm:grid-cols-2 sm:divide-y-0 sm:gap-y-10 sm:py-10 lg:mt-16 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-white/10 lg:py-0"
        >
          {RESULT_METRICS.map((m, idx) => (
            <div
              key={m.id}
              className="py-8 sm:py-0 sm:pr-8 lg:px-8 lg:py-10 lg:first:pl-0 lg:last:pr-0"
            >
              <div className="font-display text-[clamp(2.35rem,4vw,3.5rem)] font-medium leading-none tracking-[-0.035em] text-[#FFFFFF]">
                <span
                  ref={(el) => {
                    numberRefs.current[idx] = el;
                  }}
                  className="tabular-nums"
                >
                  {m.prefix}
                  {m.target.toFixed(m.decimals)}
                  {m.suffix}
                </span>
              </div>
              <div className="mt-3 font-sans text-[16px] font-medium text-[#FFFFFF]">
                {m.label}
              </div>
              <p className="mt-1.5 max-w-[30ch] font-sans text-[14px] leading-[1.55] text-white/68">
                {m.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Bleed Endless Scrolling Client Quotes (Pic 1) */}
      <div
        aria-label="Client testimonials"
        className="kova-marquee-wrap relative mt-16 w-full overflow-hidden py-2 md:mt-24"
      >
        <div
          aria-hidden="true"
          className="kova-marquee-fade-left pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-28"
        />
        <div
          aria-hidden="true"
          className="kova-marquee-fade-right pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-28"
        />

        <div className="kova-marquee-track flex gap-6 pr-6">
          {marqueeItems.map((item, idx) => {
            const isDuplicate = idx >= CLIENT_QUOTES.length;
            return (
              <article
                key={`${item.id}-${idx}`}
                aria-hidden={isDuplicate}
                className="flex w-[300px] shrink-0 flex-col justify-between gap-8 rounded-[10px] border border-white/10 bg-[#141414] p-6 transition-colors hover:border-[#96314A]/55 sm:w-[390px] sm:p-8 lg:w-[440px]"
              >
                <div>
                  <span className="inline-flex items-center rounded-full border border-[#96314A]/65 bg-[#96314A]/18 px-3.5 py-1.5 font-mono text-[11.5px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap">
                    {item.outcome}
                  </span>

                  <blockquote className="mt-5 font-sans text-[16px] leading-[1.6] text-[#FFFFFF] sm:text-[17px]">
                    {item.quote}
                  </blockquote>
                </div>

                <div className="flex items-center gap-3.5 border-t border-white/10 pt-5">
                  <img
                    src={item.avatar}
                    alt={isDuplicate ? '' : `${item.author} portrait`}
                    className="h-11 w-11 shrink-0 rounded-full border border-white/16 object-cover object-top"
                  />
                  <div className="min-w-0">
                    <div className="truncate font-display text-[15px] font-medium text-[#FFFFFF]">
                      {item.author}
                    </div>
                    <div className="truncate font-mono text-[12px] text-white/60">
                      {item.role}, {item.company}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
