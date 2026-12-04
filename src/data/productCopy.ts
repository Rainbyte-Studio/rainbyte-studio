import type { Language, Project, ProjectStatus } from '../types/portfolio.ts';

/** Copy for product-specific portfolio features (status, case-study facts, demo CTA). */
export const PRODUCT_COPY = {
  en: {
    status: { live: 'Live', beta: 'Beta', 'in-development': 'In development' } as Record<ProjectStatus, string>,
    statusPrefix: 'Status',
    factsHeading: 'Project facts',
    roleLabel: 'Studio role',
    timelineLabel: 'Timeline',
    highlightsHeading: 'Key decisions',
    studioUseHeading: 'Used by our own studio',
    viewDemo: 'Demo',
    viewScreenshots: 'Screenshots',
    mediaSwitchLabel: 'Choose preview',
    visitProduct: 'Visit product',
    joinBeta: 'Join the waitlist',
    betaNote:
      'Private beta: new accounts join a waitlist and get access once approved.',
    opensProductSite: '(opens the product site in a new tab)',
  },
  el: {
    status: { live: 'Σε λειτουργία', beta: 'Beta', 'in-development': 'Σε ανάπτυξη' } as Record<ProjectStatus, string>,
    statusPrefix: 'Κατάσταση',
    factsHeading: 'Στοιχεία έργου',
    roleLabel: 'Ρόλος studio',
    timelineLabel: 'Χρονοδιάγραμμα',
    highlightsHeading: 'Βασικές αποφάσεις',
    studioUseHeading: 'Το χρησιμοποιούμε κι εμείς',
    viewDemo: 'Demo',
    viewScreenshots: 'Στιγμιότυπα',
    mediaSwitchLabel: 'Επιλογή προεπισκόπησης',
    visitProduct: 'Δείτε το προϊόν',
    joinBeta: 'Εγγραφή στη λίστα αναμονής',
    betaNote:
      'Ιδιωτική beta: οι νέοι λογαριασμοί μπαίνουν σε λίστα αναμονής και αποκτούν πρόσβαση μετά από έγκριση.',
    opensProductSite: '(ανοίγει το site του προϊόντος σε νέα καρτέλα)',
  },
} as const;

export const getLocalizedCaseStudy = (project: Project, language: Language) => {
  const loc = language === 'el' ? project.el : undefined;
  return {
    role: loc?.role || project.role,
    timeline: loc?.timeline || project.timeline,
    highlights: loc?.highlights?.length ? loc.highlights : project.highlights || [],
    studioUse: loc?.studioUse || project.studioUse,
  };
};
