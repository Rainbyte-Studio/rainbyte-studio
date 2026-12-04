import React, { useEffect, useRef, useState } from 'react';
import { Cookie } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CONSENT_COPY } from '../data/consentCopy';
import { OPEN_CONSENT_EVENT, readConsent, setConsent, type ConsentChoice } from '../analytics/analytics';
import { GlassButton } from './glass';

/**
 * Analytics consent banner. Shown until the visitor chooses; reopened from
 * "Cookie settings" in the footer. Accept and Decline have equal weight, and
 * nothing is measured before Accept. Not modal: the page stays usable.
 */
export const ConsentBanner: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const copy = CONSENT_COPY[language];
  const [open, setOpen] = useState(() => readConsent() === null);
  const panelRef = useRef<HTMLElement>(null);
  const reopenedRef = useRef(false);

  useEffect(() => {
    const reopen = () => {
      reopenedRef.current = true;
      setOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  useEffect(() => {
    // Move focus only when the visitor asked for the settings.
    if (open && reopenedRef.current) panelRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
  }, [open]);

  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    setConsent(choice);
    reopenedRef.current = false;
    setOpen(false);
  };

  return (
    <section
      ref={panelRef}
      role="region"
      aria-label={copy.regionLabel}
      className="fixed z-[60] bottom-3 left-3 right-20 sm:right-auto sm:bottom-6 sm:left-6 sm:max-w-md rounded-3xl liquid-glass-overlay p-5"
    >
      <div className="flex items-start gap-3">
        <Cookie aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-[#0066DD] dark:text-[#64AAFF]" />
        <div className="min-w-0">
          <h2 className="type-h4 text-[#17181B] dark:text-[#F5F5F7] mb-1.5">{copy.title}</h2>
          <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
            {copy.body}{' '}
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="inline underline underline-offset-4 decoration-1 text-[#0066DD] dark:text-[#64AAFF] cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              {copy.policyLink}
            </button>
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <GlassButton variant="glass" size="sm" onClick={() => choose('denied')}>
          {copy.decline}
        </GlassButton>
        <GlassButton variant="glass" size="sm" onClick={() => choose('granted')}>
          {copy.accept}
        </GlassButton>
      </div>
    </section>
  );
};
