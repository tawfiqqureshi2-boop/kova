import { useEffect, useState } from 'react';
import { ArrowUp } from '@phosphor-icons/react';
import { SITE } from '../data/site';
import { KovaMark } from './KovaMark';
import { FooterWordmarkShader } from './FooterWordmarkShader';

interface FooterProps {
  onNavigate: (href: string) => void;
  onBackToTop: () => void;
}

export function Footer({ onNavigate, onBackToTop }: FooterProps) {
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setUtcTime(
        `${now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'UTC',
        })} UTC`,
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="relative overflow-x-clip border-t border-white/10 bg-[#141414] pt-16 pb-[max(28px,env(safe-area-inset-bottom))]">
      <div className="shell">
        {/* Top Row */}
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onBackToTop();
              }}
              className="inline-flex min-h-[44px] items-center gap-3 text-[#FFFFFF]"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#96314A] text-[#FFFFFF]">
                <KovaMark size={17} />
              </span>
              <span className="font-display text-[17px] font-bold tracking-[-0.02em]">
                {SITE.name}
              </span>
            </a>
            <p className="mt-3 max-w-[30ch] font-sans text-[14px] leading-[1.55] text-white/64">
              {SITE.tagline}. Designing and building clear websites for teams that sell seriously.
            </p>
          </div>

          <div className="flex flex-wrap items-start gap-12 sm:gap-16">
            <nav aria-label="Footer navigation" className="flex flex-col gap-0.5">
              <span className="mb-1.5 font-mono text-[11px] text-white/48">Sections</span>
              {SITE.nav.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="inline-flex min-h-[44px] items-center font-sans text-[14px] text-white/78 transition-colors hover:text-[#FFFFFF]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#contact');
                }}
                className="inline-flex min-h-[44px] items-center font-sans text-[14px] text-white/78 transition-colors hover:text-[#FFFFFF]"
              >
                Contact
              </a>
            </nav>

            <div className="flex flex-col gap-0.5">
              <span className="mb-1.5 font-mono text-[11px] text-white/48">Elsewhere</span>
              {SITE.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center font-sans text-[14px] text-white/78 transition-colors hover:text-[#FFFFFF]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Monumental Architectural Wordmark with live hero shader */}
        <div className="mt-14 border-t border-white/10 pt-8 md:mt-20 md:pt-10">
          <FooterWordmarkShader />
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[12px] text-white/56">
            <span>{SITE.copyright}</span>
            <span className="tabular-nums">{utcTime || 'UTC'}</span>
          </div>

          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-white/18 px-5 py-2 font-mono text-[12px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:border-[#96314A] hover:bg-[#96314A] active:scale-[0.98]"
          >
            <span>Back to top</span>
            <ArrowUp size={13} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
