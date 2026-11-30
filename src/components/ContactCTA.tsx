import React from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SITE_CONTENT } from '../data/content';
import { CONTACT_EMAILS } from '../data/projects';
import { GlassButton, GlassPanel } from './glass';

interface ContactCTAProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const ContactCTA: React.FC<ContactCTAProps> = ({ currentView, onNavigate }) => {
  const { language } = useLanguage();

  // Never render the Contact CTA on the Contact page itself
  if (currentView === 'contact') {
    return null;
  }

  const ctaMap = SITE_CONTENT[language].contactCtaByView;
  const viewKey = (
    ['home', 'work', 'services', 'studio', 'project'].includes(currentView)
      ? currentView
      : 'home'
  ) as keyof typeof ctaMap;
  const copy = ctaMap[viewKey];

  return (
    <section
      aria-label={copy.eyebrow}
      className="pb-16 sm:pb-20 md:pb-24 max-w-7xl mx-auto px-4 sm:px-6 md:px-10 w-full"
    >
      <GlassPanel
        variant="surface"
        padding="lg"
        rounded="3xl"
        className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8"
      >
        <div className="max-w-2xl min-w-0">
          <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-3">
            {copy.eyebrow}
          </span>
          <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-3 text-balance">
            {copy.heading}
          </h2>
          <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE]">
            {copy.description}
          </p>
        </div>
        <div className="w-full sm:w-auto shrink-0 flex flex-col sm:items-end gap-2.5">
          <GlassButton
            variant="primary"
            size="lg"
            onClick={() => {
              onNavigate('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group w-full sm:w-auto"
          >
            <span>{copy.ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </GlassButton>
          <a
            href={`mailto:${CONTACT_EMAILS.general}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#0066DD] dark:text-[#64AAFF] hover:underline px-1"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>{CONTACT_EMAILS.general}</span>
          </a>
        </div>
      </GlassPanel>
    </section>
  );
};
