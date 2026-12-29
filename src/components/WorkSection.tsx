import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from '@phosphor-icons/react';
import {
  PROJECTS,
  PROJECT_FILTERS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/projects';

gsap.registerPlugin(ScrollTrigger);

interface WorkSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function WorkSection({ onSelectProject }: WorkSectionProps) {
  const [filter, setFilter] = useState<'All' | ProjectCategory>('All');
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    let raf1 = 0;
    let raf2 = 0;
    let timerId = 0;

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    raf1 = window.requestAnimationFrame(() => {
      refresh();
      raf2 = window.requestAnimationFrame(() => {
        refresh();
      });
    });

    timerId = window.setTimeout(refresh, 180);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(timerId);
    };
  }, [filter]);

  const filtered = useMemo(() => {
    if (filter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === filter);
  }, [filter]);

  const hasFeatured = filtered.length % 2 === 1;
  const featured = hasFeatured ? filtered[0] : null;
  const gridItems = hasFeatured ? filtered.slice(1) : filtered;

  return (
    <section
      id="work"
      className="relative overflow-x-clip border-t border-white/10 bg-[#141414] py-24 md:py-36"
    >
      <div className="shell">
        {/* Header Row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <h2 className="display-safe font-display text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#FFFFFF]">
              Selected work
            </h2>
            <p className="mt-3 max-w-[46ch] font-sans text-[15px] leading-[1.55] text-white/74 md:text-[17px]">
              Recent sites and product builds shipped for B2B and founder-led teams.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects"
            className="flex flex-wrap items-center gap-2.5"
          >
            {PROJECT_FILTERS.map((item) => {
              const active = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item)}
                  className={`min-h-[44px] shrink-0 rounded-full border px-4 py-2 font-sans text-[13px] leading-none font-medium whitespace-nowrap transition-colors sm:px-5 ${
                    active
                      ? 'border-white/20 bg-[#96314A] text-[#FFFFFF]'
                      : 'border-white/14 bg-transparent text-white/74 hover:border-white/30 hover:text-[#FFFFFF]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Featured Lead Project */}
        {featured && (
          <motion.article
            key={featured.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="group mt-14 grid grid-cols-1 items-stretch overflow-hidden rounded-[10px] border border-white/10 bg-[#1D1D1D] md:mt-16 lg:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => onSelectProject(featured)}
              data-cursor="VIEW"
              aria-label={`Open ${featured.title} case study`}
              className="relative block aspect-[16/10] w-full overflow-hidden bg-[#242424] text-left lg:col-span-7 lg:aspect-auto lg:min-h-[440px]"
            >
              <img
                src={featured.cover}
                alt={featured.coverAlt}
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </button>

            <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-white/58">
                  <span className="tabular-nums">
                    {featured.index} · {featured.year}
                  </span>
                  <span>{featured.industry}</span>
                </div>

                <h3 className="display-safe mt-4 font-display text-[clamp(1.65rem,2.6vw,2.35rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#FFFFFF]">
                  {featured.title}
                </h3>

                <p className="mt-3 max-w-[44ch] font-sans text-[15px] leading-[1.6] text-white/76 md:text-[16px]">
                  {featured.summary}
                </p>

                <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                  {featured.metrics.map((metric) => (
                    <div key={metric.label}>
                      <dd className="font-display text-[clamp(1.5rem,2.2vw,1.9rem)] font-medium leading-none tracking-[-0.025em] text-[#FFFFFF] tabular-nums">
                        {metric.value}
                      </dd>
                      <dt className="mt-1.5 font-sans text-[12px] leading-[1.4] text-white/60">
                        {metric.label}
                      </dt>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => onSelectProject(featured)}
                  className="inline-flex min-h-[44px] flex-1 shrink-0 items-center justify-center gap-2 rounded-full border border-white/14 bg-[#96314A] px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:bg-[#AD3B57] active:scale-[0.98]"
                >
                  <span>Read case</span>
                  <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                </button>

                <a
                  href={featured.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:border-white/38 hover:bg-white/[0.06] active:scale-[0.98]"
                >
                  <span>Visit site</span>
                  <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.article>
        )}

        {/* Remaining / Even Projects in Balanced 2-Column Grid */}
        {gridItems.length > 0 && (
          <div
            className={`${
              featured ? 'mt-8 md:mt-10' : 'mt-14 md:mt-16'
            } grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10`}
          >
            {gridItems.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.6,
                  delay: (idx % 2) * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col overflow-hidden rounded-[10px] border border-white/10 bg-[#1D1D1D] transition-colors hover:border-white/22"
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  data-cursor="VIEW"
                  aria-label={`Open ${project.title} case study`}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-[#242424] text-left"
                >
                  <img
                    src={project.cover}
                    alt={project.coverAlt}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between gap-6 p-6 sm:p-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-white/58">
                      <span className="tabular-nums">
                        {project.index} · {project.year}
                      </span>
                      <span>{project.industry}</span>
                    </div>

                    <h3 className="display-safe mt-3 font-display text-[clamp(1.4rem,2.1vw,1.85rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#FFFFFF]">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 font-sans text-[15px] leading-[1.58] text-white/74">
                      {project.summary}
                    </p>

                    <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
                      {project.metrics.map((metric) => (
                        <div key={metric.label}>
                          <dd className="font-display text-[1.4rem] font-medium leading-none tracking-[-0.02em] text-[#FFFFFF] tabular-nums">
                            {metric.value}
                          </dd>
                          <dt className="mt-1.5 font-sans text-[12px] leading-[1.35] text-white/60">
                            {metric.label}
                          </dt>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="shadow-accent inline-flex min-h-[44px] flex-1 shrink-0 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#96314A] px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:bg-[#AD3B57] active:scale-[0.98]"
                    >
                      <span>Read case</span>
                      <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                    </button>

                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/14 px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-white/84 whitespace-nowrap transition-colors hover:border-white/34 hover:text-[#FFFFFF] active:scale-[0.98]"
                    >
                      <span>Visit site</span>
                      <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
