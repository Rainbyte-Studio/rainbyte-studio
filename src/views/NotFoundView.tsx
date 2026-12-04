import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { GlassButton, GlassPanel } from '../components/glass';

const COPY = {
  en: {
    code: '404',
    title: 'This page does not exist',
    body: 'The link may be old or mistyped. Here are the best places to continue.',
    home: 'Home',
    work: 'Our work',
    contact: 'Contact us',
  },
  el: {
    code: '404',
    title: 'Αυτή η σελίδα δεν υπάρχει',
    body: 'Ο σύνδεσμος μπορεί να είναι παλιός ή να έχει λάθος. Μπορείτε να συνεχίσετε από εδώ.',
    home: 'Αρχική',
    work: 'Τα έργα μας',
    contact: 'Επικοινωνία',
  },
} as const;

export const NOT_FOUND_COPY = COPY;

export const NotFoundView: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const copy = COPY[language];
  return (
    <div className="pt-32 sm:pt-40 pb-20 max-w-3xl mx-auto px-4 sm:px-6">
      <GlassPanel variant="surface" padding="lg" rounded="3xl" className="text-center">
        <p className="font-mono text-sm text-[#0066DD] dark:text-[#64AAFF] mb-3">{copy.code}</p>
        <h1 className="type-h1 text-[#17181B] dark:text-[#F5F5F7] mb-4">{copy.title}</h1>
        <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE] mb-8 max-w-xl mx-auto">{copy.body}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <GlassButton variant="primary" size="md" onClick={() => onNavigate('home')}>
            <span>{copy.home}</span>
          </GlassButton>
          <GlassButton variant="glass" size="md" onClick={() => onNavigate('work')}>
            <span>{copy.work}</span>
            <ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
          </GlassButton>
          <GlassButton variant="glass" size="md" onClick={() => onNavigate('contact')}>
            <span>{copy.contact}</span>
          </GlassButton>
        </div>
      </GlassPanel>
    </div>
  );
};
