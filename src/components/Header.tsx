import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowUpRight } from '@phosphor-icons/react';
import { SITE } from '../data/site';
import { KovaMark } from './KovaMark';

interface HeaderProps {
  onNavigate: (href: string) => void;
  onStartProject: () => void;
  onMenuOpenChange?: (open: boolean) => void;
}

export function Header({ onNavigate, onStartProject, onMenuOpenChange }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [menuOpen, setMenuOpen] = useState(false);
  const brandMarkRef = useRef<HTMLSpanElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<string>('');

  useEffect(() => {
    const sentinel = document.getElementById('header-sentinel');
    if (!sentinel) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsScrolled(!entry?.isIntersecting);
      },
      { threshold: 0 },
    );

    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const navIds = SITE.nav.map((item) => item.id);
    let rafId: number | null = null;

    const getMeasuredEl = (id: string): HTMLElement | null => {
      const el = document.getElementById(id);
      if (!el) return null;
      return el.parentElement?.classList.contains('pin-spacer')
        ? el.parentElement
        : el;
    };

    const setNextActive = (next: string) => {
      if (activeIdRef.current !== next) {
        activeIdRef.current = next;
        setActiveId(next);
      }
    };

    const updateActive = () => {
      rafId = null;

      if (window.scrollY < 80) {
        setNextActive('');
        return;
      }

      const headerEl = document.getElementById('site-header');
      const headerH = headerEl ? headerEl.getBoundingClientRect().height : 72;
      const probeY = Math.max(headerH + 24, window.innerHeight * 0.3);

      const contactEl = getMeasuredEl('contact');
      if (contactEl && contactEl.getBoundingClientRect().top <= probeY) {
        setNextActive('');
        return;
      }

      let current = '';
      for (const id of navIds) {
        const target = getMeasuredEl(id);
        if (!target) continue;
        const rect = target.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = id;
        } else {
          break;
        }
      }

      // Guard if the very bottom of the page is reached and contact is visible
      if (
        contactEl &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 24
      ) {
        setNextActive('');
        return;
      }

      setNextActive(current);
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    onMenuOpenChange?.(menuOpen);
    if (menuOpen) {
      const firstLink = mobileMenuRef.current?.querySelector<HTMLElement>('a, button');
      firstLink?.focus();
    }
  }, [menuOpen, onMenuOpenChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const spinMark = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !brandMarkRef.current) return;
    gsap.fromTo(
      brandMarkRef.current,
      { rotation: 0, scale: 1 },
      {
        rotation: 360,
        scale: 1.08,
        duration: 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
        onComplete: () => {
          gsap.to(brandMarkRef.current, { scale: 1, duration: 0.2 });
        },
      },
    );
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === '#top') spinMark();
    if (menuOpen) {
      setMenuOpen(false);
      onMenuOpenChange?.(false);
      window.requestAnimationFrame(() => onNavigate(href));
      return;
    }
    onNavigate(href);
  };

  const handleCtaClick = () => {
    if (menuOpen) {
      setMenuOpen(false);
      onMenuOpenChange?.(false);
      window.requestAnimationFrame(() => onStartProject());
      return;
    }
    onStartProject();
  };

  return (
    <>
      <header
        id="site-header"
        className={`site-header${isScrolled ? ' is-scrolled' : ''}`}
      >
        <div className="site-header__bar">
          <a
            href="#top"
            className="brand-link"
            aria-label="KOVA Home"
            onClick={(e) => handleLinkClick(e, '#top')}
          >
            <span ref={brandMarkRef} className="brand-mark" aria-hidden="true">
              <KovaMark size={18} />
            </span>
            <span className="brand-wordmark">{SITE.name}</span>
          </a>

          <nav className="header-nav" aria-label="Primary">
            {SITE.nav.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`header-nav__link${active ? ' is-active' : ''}`}
                  aria-current={active ? 'location' : undefined}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="header-cta"
              aria-label={SITE.primaryCta}
              onClick={handleCtaClick}
            >
              <span className="header-cta__label">{SITE.primaryCta}</span>
              <span className="header-cta__icon" aria-hidden="true">
                <ArrowUpRight size={15} weight="bold" />
              </span>
            </button>

            <button
              ref={toggleBtnRef}
              type="button"
              className="header-menu-toggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="header-menu-bars" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Mobile Menu Drawer */}
      <div
        ref={mobileMenuRef}
        id="mobile-menu"
        className={`mobile-menu${menuOpen ? ' is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className="mobile-menu__links" aria-label="Mobile Navigation">
          {SITE.nav.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={`mobile-menu__link${active ? ' is-active' : ''}`}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={22} weight="regular" aria-hidden="true" />
              </a>
            );
          })}
        </nav>

        <button type="button" className="mobile-menu__cta" onClick={handleCtaClick}>
          <span>{SITE.primaryCta}</span>
          <ArrowUpRight size={17} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
