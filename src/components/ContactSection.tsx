import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Copy } from '@phosphor-icons/react';
import { SERVICES } from '../data/services';
import { SITE } from '../data/site';

interface ContactSectionProps {
  selectedScopeId: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ selectedScopeId }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [context, setContext] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'failed'>('idle');
  const [honey, setHoney] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedScopeId) return;
    const service = SERVICES.find((s) => s.id === selectedScopeId);
    if (!service) return;
    setContext((prev) => (prev.trim() ? prev : `Interested in ${service.title}: `));
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  }, [selectedScopeId]);

  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError('Enter your name.');
      return false;
    }
    setNameError('');
    return true;
  };

  const validateEmail = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || !EMAIL_RE.test(trimmed)) {
      setEmailError('Enter a valid work email.');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const okName = validateName(name);
    const okEmail = validateEmail(email);
    if (!okName || !okEmail) {
      setStatus('idle');
      return;
    }

    if (honey) {
      setStatus('sent');
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    setStatus('submitting');

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${SITE.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          details: context.trim() || '(no extra details provided)',
          _subject: `New KOVA inquiry (${trimmedName})`,
          _replyto: trimmedEmail,
          _template: 'table',
          _captcha: 'false',
          _honey: honey,
        }),
      });

      const data = (await res.json().catch(() => null)) as { success?: string | boolean } | null;
      if (res.ok && (data?.success === 'true' || data?.success === true)) {
        setStatus('sent');
        setName('');
        setEmail('');
        setContext('');
        setNameError('');
        setEmailError('');
        return;
      }

      setStatus('failed');
    } catch {
      setStatus('failed');
    }
  };

  const copyText = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall back to execCommand below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyText(SITE.email);
    if (ok) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const mailtoHref = `mailto:${SITE.email}?subject=${encodeURIComponent(
    'Project inquiry',
  )}&body=${encodeURIComponent(
    `Name: ${name || '(not provided)'}\nEmail: ${email || '(not provided)'}\nProject details: ${context || '(none added)'}`,
  )}`;

  return (
    <section
      id="contact"
      className="relative overflow-x-clip border-t border-white/10 bg-[#191919] py-24 md:py-36"
    >
      <div className="shell">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <h2 className="display-safe font-display text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#FFFFFF]">
              {SITE.primaryCta}
            </h2>
            <p className="mt-4 max-w-[40ch] font-sans text-[15px] leading-[1.6] text-white/74 md:text-[17px]">
              Tell us what you are building and when you want to launch. We read every note ourselves and reply within one business day.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-7">
              <div className="flex items-center gap-2.5 font-mono text-[12px] text-white/76">
                <span className="inline-block h-2 w-2 rounded-full bg-[#38D996]" aria-hidden="true" />
                <span>{SITE.availability}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`mailto:${SITE.email}`}
                  className="font-display text-[17px] font-medium text-[#FFFFFF] transition-colors hover:text-[#F0A8B9] sm:text-[19px]"
                >
                  {SITE.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy studio email"
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-white/18 bg-white/[0.03] px-4 py-2 font-mono text-[12px] leading-none text-white/78 whitespace-nowrap transition-colors hover:border-white/35 hover:text-[#FFFFFF] active:scale-[0.98]"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={12} weight="bold" className="text-[#38D996]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} weight="regular" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right Form Container — Minimalist fields, same full height (Pic 4) */}
          <motion.form
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="shadow-panel flex min-h-[500px] flex-col justify-between rounded-[10px] border border-white/12 bg-[#141414] p-6 sm:min-h-[530px] sm:p-8 lg:col-span-7 lg:p-10"
          >
            <input
              type="text"
              name="_honey"
              value={honey}
              onChange={(e) => setHoney(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div className="flex flex-1 flex-col gap-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="brief-name" className="font-mono text-[12px] font-medium text-white/86">
                    Your name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="brief-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError) validateName(e.target.value);
                    }}
                    onBlur={(e) => validateName(e.target.value)}
                    placeholder="Alex Rivera"
                    autoComplete="name"
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={nameError ? 'brief-name-error' : undefined}
                    className="min-h-[48px] rounded-[10px] border border-white/16 bg-[#1D1D1D] px-4 font-sans text-[16px] text-[#FFFFFF] placeholder:text-white/40 focus:border-[#96314A] focus:outline-none"
                  />
                  {nameError && (
                    <p id="brief-name-error" role="alert" className="font-sans text-[13px] text-[#F2849E]">
                      {nameError}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="brief-email" className="font-mono text-[12px] font-medium text-white/86">
                    Work email
                  </label>
                  <input
                    id="brief-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) validateEmail(e.target.value);
                    }}
                    onBlur={(e) => validateEmail(e.target.value)}
                    placeholder="alex@company.com"
                    autoComplete="email"
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'brief-email-error' : undefined}
                    className="min-h-[48px] rounded-[10px] border border-white/16 bg-[#1D1D1D] px-4 font-sans text-[16px] text-[#FFFFFF] placeholder:text-white/40 focus:border-[#96314A] focus:outline-none"
                  />
                  {emailError && (
                    <p id="brief-email-error" role="alert" className="font-sans text-[13px] text-[#F2849E]">
                      {emailError}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <label htmlFor="brief-context" className="font-mono text-[12px] font-medium text-white/86">
                  Project details
                </label>
                <textarea
                  id="brief-context"
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Share your current URL, goals, or any key deadlines."
                  className="min-h-[210px] flex-1 resize-none rounded-[10px] border border-white/16 bg-[#1D1D1D] px-4 py-3.5 font-sans text-[16px] text-[#FFFFFF] placeholder:text-white/40 focus:border-[#96314A] focus:outline-none sm:min-h-[230px]"
                />
              </div>
            </div>

            {status === 'sent' && (
              <div
                role="status"
                className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#38D996]/45 bg-[#38D996]/12 p-4"
              >
                <p className="font-sans text-[14px] font-medium text-[#FFFFFF]">
                  Note sent. We will reply within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-[#38D996] px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-[#141414] whitespace-nowrap active:scale-[0.98]"
                >
                  Send another
                </button>
              </div>
            )}

            {status === 'failed' && (
              <div
                role="alert"
                className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#F2849E]/55 bg-[#96314A]/20 p-4"
              >
                <p className="font-sans text-[14px] font-medium text-[#FFFFFF]">
                  Could not send automatically. Open it in your email app instead.
                </p>
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#96314A] px-5 py-2 font-sans text-[13.5px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap hover:bg-[#AD3B57] active:scale-[0.98]"
                >
                  <span>Open email</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </a>
              </div>
            )}

            <div className="mt-7 flex items-center">
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="shadow-accent inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2.5 rounded-full border border-white/15 bg-[#96314A] px-6 py-2.5 font-sans text-[14px] leading-none font-medium text-[#FFFFFF] whitespace-nowrap transition-colors hover:bg-[#AD3B57] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:px-7 md:text-[15px]"
              >
                <span>{status === 'submitting' ? 'Sending...' : SITE.primaryCta}</span>
                {status !== 'submitting' && (
                  <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                )}
              </button>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
