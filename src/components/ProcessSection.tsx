import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CaretLeft,
  CaretRight,
  CheckCircle,
  Code,
  Compass,
  PenNib,
  RocketLaunch,
} from '@phosphor-icons/react';
import { PROCESS_STEPS, type ProcessStep } from '../data/process';

gsap.registerPlugin(ScrollTrigger);

function StepIcon({ iconKey, size = 20 }: { iconKey: ProcessStep['iconKey']; size?: number }) {
  switch (iconKey) {
    case 'plan':
      return <Compass size={size} weight="duotone" aria-hidden="true" />;
    case 'design':
      return <PenNib size={size} weight="duotone" aria-hidden="true" />;
    case 'build':
      return <Code size={size} weight="duotone" aria-hidden="true" />;
    case 'launch':
      return <RocketLaunch size={size} weight="duotone" aria-hidden="true" />;
  }
}

export function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const setStepIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(PROCESS_STEPS.length - 1, nextIdx));
    if (activeIndexRef.current !== clamped) {
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 1 });
      return;
    }

    const syncMobileState = () => {
      if (!viewport) return;
      const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: 0.25 + ratio * 0.75 });
      }
      setStepIndex(Math.round(ratio * (PROCESS_STEPS.length - 1)));
    };

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const getDistance = () => {
        const viewWidth = viewport?.clientWidth ?? section.clientWidth;
        return Math.max(0, track.scrollWidth - viewWidth);
      };

      gsap.set(track, { x: 0 });
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: 0.25 });
      }
      setStepIndex(0);

      gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(getDistance(), 400)}`,
          pin: true,
          anticipatePin: 1,
          scrub: 0.3,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              gsap.set(progressBarRef.current, { scaleX: 0.25 + self.progress * 0.75 });
            }
            const nextIdx = Math.round(self.progress * (PROCESS_STEPS.length - 1));
            setStepIndex(nextIdx);
          },
        },
      });
    });

    mm.add('(max-width: 767px)', () => {
      gsap.set(track, { clearProps: 'transform' });
      syncMobileState();
    });

    let refreshRaf = 0;
    const scheduleRefresh = () => {
      if (refreshRaf) return;
      refreshRaf = window.requestAnimationFrame(() => {
        refreshRaf = 0;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    };

    const images = Array.from(section.querySelectorAll<HTMLImageElement>('img'));
    const pendingImages = images.filter((img) => !img.complete);
    pendingImages.forEach((img) => {
      img.addEventListener('load', scheduleRefresh, { once: true });
      img.addEventListener('error', scheduleRefresh, { once: true });
    });

    const refreshId = window.setTimeout(scheduleRefresh, 150);

    return () => {
      window.clearTimeout(refreshId);
      if (refreshRaf) window.cancelAnimationFrame(refreshRaf);
      pendingImages.forEach((img) => {
        img.removeEventListener('load', scheduleRefresh);
        img.removeEventListener('error', scheduleRefresh);
      });
      mm.revert();
    };
  }, []);

  const handleMobileScroll = () => {
    const vp = viewportRef.current;
    if (!vp || window.innerWidth >= 768) return;
    const maxScroll = Math.max(1, vp.scrollWidth - vp.clientWidth);
    const ratio = Math.min(1, Math.max(0, vp.scrollLeft / maxScroll));
    if (progressBarRef.current) {
      gsap.set(progressBarRef.current, { scaleX: 0.25 + ratio * 0.75 });
    }
    const idx = Math.round(ratio * (PROCESS_STEPS.length - 1));
    setStepIndex(idx);
  };

  const scrollMobileBy = (dir: -1 | 1) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const card = vp.querySelector<HTMLElement>('.process-card');
    const stepPx = card ? card.offsetWidth + 20 : vp.clientWidth * 0.86;
    vp.scrollBy({ left: dir * stepPx, behavior: 'smooth' });
  };

  const current = PROCESS_STEPS[activeIndex] ?? PROCESS_STEPS[0];

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip border-t border-white/10 bg-[#191919] md:h-[100svh] md:max-h-[100svh]"
    >
      {/* Top Header & Progress Rail */}
      <div className="shell shrink-0 pt-[calc(var(--header-h)+14px)] pb-3 md:pt-[calc(var(--header-h)+18px)] md:pb-4 lg:pt-[calc(var(--header-h)+22px)] lg:pb-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-4">
          <div>
            <h2 className="display-safe font-display text-[clamp(1.75rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#FFFFFF]">
              Six weeks from kickoff to live
            </h2>
            <p className="mt-1.5 max-w-[46ch] font-sans text-[14.5px] leading-[1.5] text-white/74 md:text-[15.5px]">
              A straightforward schedule with weekly browser previews and zero guesswork.
            </p>
          </div>
          <span className="shrink-0 font-mono text-[12px] font-medium text-white/64 tabular-nums">
            Step {current.index} / 04 · {current.window}
          </span>
        </div>

        <div className="relative mt-3 h-[2px] w-full overflow-hidden bg-white/12 md:mt-4">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#96314A]"
            style={{ transform: 'scaleX(0.25)' }}
          />
        </div>
      </div>

      {/* Horizontal Scrolling Card Track */}
      <div
        ref={viewportRef}
        onScroll={handleMobileScroll}
        data-lenis-prevent-touch
        data-lenis-prevent-horizontal
        className="no-scrollbar flex-1 min-h-0 overflow-x-auto overscroll-x-contain snap-x snap-mandatory py-2 [touch-action:pan-x_pan-y] md:flex md:items-center md:overflow-hidden md:overscroll-auto md:snap-none md:py-4"
      >
        <div
          ref={trackRef}
          className="flex w-max shrink-0 flex-row flex-nowrap items-stretch gap-5 px-[var(--shell-pad)] md:gap-8 md:pl-[max(var(--shell-pad),calc((100vw-var(--shell-max))/2+var(--shell-pad)))] md:pr-[max(var(--shell-pad),calc((100vw-var(--shell-max))/2+var(--shell-pad)))]"
        >
          {PROCESS_STEPS.map((step) => (
            <article
              key={step.id}
              className="process-card shadow-panel grid w-[86vw] shrink-0 snap-center grid-cols-1 overflow-hidden rounded-[10px] border border-white/12 bg-[#141414] sm:w-[78vw] md:h-[min(640px,calc(100svh-var(--header-h)-195px))] md:w-[min(82vw,960px)] md:grid-rows-[minmax(0,46%)_minmax(0,54%)] lg:h-[clamp(380px,calc(100svh-var(--header-h)-195px),520px)] lg:w-[min(74vw,1040px)] lg:grid-cols-12 lg:grid-rows-1"
            >
              {/* Visual Half with Stock Photo */}
              <div className="relative aspect-[16/10] w-full min-h-0 overflow-hidden bg-[#242424] md:aspect-auto md:h-full lg:col-span-6">
                <img
                  src={step.image}
                  alt={step.imageAlt}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(20, 20, 20, 0.85) 0%, rgba(20, 20, 20, 0.18) 52%, rgba(20, 20, 20, 0.28) 100%)',
                  }}
                />
                <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#141414]/82 px-3.5 py-1.5 font-mono text-[11.5px] leading-none font-medium text-[#FFFFFF] backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-[#96314A]" />
                  <span className="tabular-nums">
                    {step.index} · {step.window}
                  </span>
                </span>

                <div className="absolute bottom-4 left-4 inline-flex items-center gap-2.5 rounded-full border border-white/18 bg-[#141414]/80 px-3.5 py-2 font-mono text-[11.5px] leading-none text-white/90 backdrop-blur-sm">
                  <span className="text-[#F0A8B9]">
                    <StepIcon iconKey={step.iconKey} size={15} />
                  </span>
                  <span>{step.output}</span>
                </div>
              </div>

              {/* Editorial Half */}
              <div className="flex min-h-0 flex-col justify-between gap-4 p-5 sm:p-6 lg:col-span-6 lg:p-7 xl:p-9">
                <div className="min-h-0">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/14 bg-[#1D1D1D] text-[#F0A8B9]">
                    <StepIcon iconKey={step.iconKey} size={20} />
                  </div>

                  <h3 className="display-safe mt-3.5 font-display text-[clamp(1.6rem,2.5vw,2.45rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
                    {step.title}
                  </h3>

                  <p className="mt-2 max-w-[42ch] font-sans text-[14.5px] leading-[1.55] text-white/76 md:text-[15.5px]">
                    {step.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5 lg:mt-5 lg:space-y-2.5 lg:pt-4">
                    {step.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-sans text-[13.5px] leading-[1.4] text-white/84 lg:text-[14px]"
                      >
                        <CheckCircle
                          size={17}
                          weight="fill"
                          className="mt-0.5 shrink-0 text-[#96314A]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex shrink-0 items-center justify-between border-t border-white/10 pt-3.5 font-mono text-[12px] text-white/64">
                  <span>Deliverable</span>
                  <span className="text-[#FFFFFF]">{step.output}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Mobile Swipe Controls (strictly hidden on desktop) */}
      <div className="shell flex shrink-0 items-center justify-between gap-4 py-4 pb-[max(20px,env(safe-area-inset-bottom))] md:hidden">
        <span className="font-mono text-[11.5px] text-white/56">
          Swipe or tap arrows to view steps
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollMobileBy(-1)}
            disabled={activeIndex === 0}
            aria-label="Previous step"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/18 bg-[#1D1D1D] text-[#FFFFFF] transition-colors hover:border-[#96314A] hover:bg-[#96314A] disabled:pointer-events-none disabled:opacity-40"
          >
            <CaretLeft size={18} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollMobileBy(1)}
            disabled={activeIndex === PROCESS_STEPS.length - 1}
            aria-label="Next step"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/18 bg-[#1D1D1D] text-[#FFFFFF] transition-colors hover:border-[#96314A] hover:bg-[#96314A] disabled:pointer-events-none disabled:opacity-40"
          >
            <CaretRight size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
