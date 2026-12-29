import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus } from '@phosphor-icons/react';
import { FAQ_ITEMS } from '../data/faq';

gsap.registerPlugin(ScrollTrigger);

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const didMountRef = useRef(false);
  const timerRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  const triggerRefreshNow = useCallback(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = 0;
    window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  }, []);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = 0;
      triggerRefreshNow();
    }, 340);

    return () => {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    };
  }, [openId, triggerRefreshNow]);

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current);
      window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section
      id="faq"
      className="relative overflow-x-clip border-t border-white/10 bg-[#141414] py-24 md:py-36"
    >
      <div className="shell">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Heading */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4"
          >
            <h2 className="display-safe font-display text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#FFFFFF]">
              Common questions
            </h2>
            <p className="mt-4 max-w-[32ch] font-sans text-[15px] leading-[1.6] text-white/74">
              Still unsure about scope or timing? Send a quick note below and we will reply directly.
            </p>
          </motion.div>

          {/* Right Accordion */}
          <div className="border-t border-white/10 lg:col-span-8">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;

              return (
                <div key={item.id} className="border-b border-white/10">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[68px] w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-white"
                  >
                    <span className="font-display text-[17px] font-medium leading-[1.35] text-[#FFFFFF] sm:text-[19px]">
                      {item.question}
                    </span>
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? 'rotate-45 border-[#96314A] bg-[#96314A] text-[#FFFFFF]'
                          : 'border-white/18 bg-transparent text-white/80'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus size={16} weight="bold" />
                    </span>
                  </button>

                  <AnimatePresence initial={false} onExitComplete={triggerRefreshNow}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        onAnimationComplete={triggerRefreshNow}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[60ch] pb-6 font-sans text-[15px] leading-[1.65] text-white/74">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
