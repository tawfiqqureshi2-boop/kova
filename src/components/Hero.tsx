import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight } from '@phosphor-icons/react';
import { SITE } from '../data/site';
import { HeroCanvas } from './HeroCanvas';

interface HeroProps {
  onStartProject: () => void;
  onViewWork: () => void;
}

export function Hero({ onStartProject, onViewWork }: HeroProps) {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip bg-[#141414] px-[var(--shell-pad)] pt-[var(--header-h)] pb-[max(28px,env(safe-area-inset-bottom))]"
    >
      <div id="header-sentinel" className="pointer-events-none absolute top-0 left-0 h-20 w-full" />
      <HeroCanvas />

      <div className="relative z-10 mx-auto flex w-full max-w-[960px] flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="display-safe font-display text-[clamp(2rem,7.8vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#FFFFFF] md:text-[clamp(2.85rem,6vw,5.1rem)] md:leading-[1.06]"
        >
          Your website should
          <br />
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: 'linear-gradient(96deg, #F0A8B9 0%, #D45D7A 100%)',
              filter: 'drop-shadow(0 0 24px rgba(150, 49, 74, 0.45))',
            }}
          >
            work harder
          </span>{' '}
          than your sales deck.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 max-w-[44ch] font-sans text-[15px] leading-[1.55] text-white/75 md:mt-7 md:text-[18px]"
        >
          Clear websites and web apps built by senior designers and engineers for B2B teams.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3.5 md:mt-9"
        >
          <button
            type="button"
            onClick={onStartProject}
            className="shadow-accent inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-full border border-white/15 bg-[#96314A] px-6 py-2.5 font-sans text-[14px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:bg-[#AD3B57] active:scale-[0.98] sm:px-7 md:text-[15px]"
          >
            <span>{SITE.primaryCta}</span>
            <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onViewWork}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.04] px-6 py-2.5 font-sans text-[14px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:border-white/38 hover:bg-white/[0.09] active:scale-[0.98] sm:px-7 md:text-[15px]"
          >
            <span>{SITE.secondaryCta}</span>
            <ArrowDownRight size={16} weight="regular" aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
