import type { Language } from '../types/portfolio.ts';

export const CONSENT_COPY: Record<
  Language,
  { title: string; body: string; accept: string; decline: string; regionLabel: string; footerLink: string; policyLink: string }
> = {
  en: {
    title: 'Analytics cookies',
    body:
      'We would like to use Google Analytics cookies to understand how visitors use this site, so we can improve it. They are set only if you accept. You can change your choice at any time from “Cookie settings” in the footer.',
    accept: 'Accept',
    decline: 'Decline',
    regionLabel: 'Cookie consent',
    footerLink: 'Cookie settings',
    policyLink: 'Privacy & cookies',
  },
  el: {
    title: 'Cookies ανάλυσης',
    body:
      'Θα θέλαμε να χρησιμοποιούμε cookies του Google Analytics για να καταλαβαίνουμε πώς χρησιμοποιείται το site και να το βελτιώνουμε. Ενεργοποιούνται μόνο αν τα αποδεχτείτε. Μπορείτε να αλλάξετε την επιλογή σας οποτεδήποτε από τις «Ρυθμίσεις cookies» στο footer.',
    accept: 'Αποδοχή',
    decline: 'Απόρριψη',
    regionLabel: 'Συγκατάθεση cookies',
    footerLink: 'Ρυθμίσεις cookies',
    policyLink: 'Απόρρητο & cookies',
  },
};
