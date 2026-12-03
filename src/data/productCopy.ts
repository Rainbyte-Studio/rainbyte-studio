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
    viewDemo: 'Demo',
    viewScreenshots: 'Screenshots',
    mediaSwitchLabel: 'Choose preview',
    visitProduct: 'Visit product',
    requestDemo: 'Request a demo',
    joinBeta: 'Join the beta',
    demoPrefill: (title: string) => `I would like to request a demo of ${title}.`,
    betaPrefill: (title: string) => `I would like to join the ${title} beta.`,
  },
  el: {
    status: { live: 'Σε λειτουργία', beta: 'Beta', 'in-development': 'Σε ανάπτυξη' } as Record<ProjectStatus, string>,
    statusPrefix: 'Κατάσταση',
    factsHeading: 'Στοιχεία έργου',
    roleLabel: 'Ρόλος studio',
    timelineLabel: 'Χρονοδιάγραμμα',
    highlightsHeading: 'Βασικές αποφάσεις',
    viewDemo: 'Demo',
    viewScreenshots: 'Στιγμιότυπα',
    mediaSwitchLabel: 'Επιλογή προεπισκόπησης',
    visitProduct: 'Δείτε το προϊόν',
    requestDemo: 'Ζητήστε demo',
    joinBeta: 'Συμμετοχή στη beta',
    demoPrefill: (title: string) => `Θα ήθελα να ζητήσω demo του ${title}.`,
    betaPrefill: (title: string) => `Θα ήθελα να συμμετάσχω στη beta του ${title}.`,
  },
} as const;

export const getLocalizedCaseStudy = (project: Project, language: Language) => {
  const loc = language === 'el' ? project.el : undefined;
  return {
    role: loc?.role || project.role,
    timeline: loc?.timeline || project.timeline,
    highlights: loc?.highlights?.length ? loc.highlights : project.highlights || [],
  };
};
