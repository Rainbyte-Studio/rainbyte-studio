import type {
  BudgetRangeId,
  FinderNeedId,
  FinderPriorityId,
  InquiryEntrySource,
  InquiryServiceSelectionId,
  InquirySubmissionRequest,
  ProjectOriginType,
  TimelineOptionId,
} from '../types/inquiry.ts';
import type { Language, Project } from '../types/portfolio.ts';
import { isProjectPublished } from './portfolioExplorer.ts';

export const CONSENT_VERSION = '2026-11-v1';

export interface ConfigurableInquiryOption<T extends string> {
  id: T;
  label: Record<Language, string>;
  description: Record<Language, string>;
}

export const FINDER_NEED_OPTIONS: ConfigurableInquiryOption<FinderNeedId>[] = [
  {
    id: 'new-website-ecommerce',
    label: {
      en: 'A new website or e-commerce store',
      el: 'Μια νέα ιστοσελίδα ή ηλεκτρονικό κατάστημα (e-shop)',
    },
    description: {
      en: 'Custom corporate websites, portfolios, and online storefronts.',
      el: 'Custom εταιρικές ιστοσελίδες, χαρτοφυλάκια έργων και ηλεκτρονικά καταστήματα.',
    },
  },
  {
    id: 'brand-visual-identity',
    label: {
      en: 'A brand or visual identity',
      el: 'Ένα νέο brand ή οπτική ταυτότητα',
    },
    description: {
      en: 'Logo design, typography, color systems, print & brand guidelines.',
      el: 'Σχεδιασμός λογοτύπου, τυπογραφία, χρωματικά συστήματα, έντυπα & brand guidelines.',
    },
  },
  {
    id: 'custom-app-product',
    label: {
      en: 'A custom application or digital product',
      el: 'Μια εξειδικευμένη εφαρμογή ή ψηφιακό προϊόν',
    },
    description: {
      en: 'Web applications, dashboards, control interfaces, and prototypes.',
      el: 'Διαδικτυακές εφαρμογές, dashboards, διεπαφές ελέγχου και διαδραστικά πρωτότυπα.',
    },
  },
  {
    id: 'game-interactive',
    label: {
      en: 'A game or interactive experience',
      el: 'Ένα παιχνίδι ή διαδραστική εμπειρία',
    },
    description: {
      en: 'Game design, gameplay systems, Unity titles, and playful web media.',
      el: 'Σχεδιασμός παιχνιδιών (Game Design), μηχανισμοί gameplay, Unity και διαδραστικά μέσα.',
    },
  },
  {
    id: 'improve-existing-presence',
    label: {
      en: 'Improve an existing digital presence',
      el: 'Βελτίωση μιας υπάρχουσας ψηφιακής παρουσίας',
    },
    description: {
      en: 'Redesigns, UX improvements, technical SEO, and content clarity.',
      el: 'Επανασχεδιασμός, βελτίωση εμπειρίας χρήστη (UX), τεχνικό SEO και δομή περιεχομένου.',
    },
  },
  {
    id: 'hosting-maintenance-support',
    label: {
      en: 'Hosting, maintenance or technical support',
      el: 'Φιλοξενία, συντήρηση ή τεχνική υποστήριξη',
    },
    description: {
      en: 'Managed Plesk hosting, Cloudflare security, updates, and ongoing care.',
      el: 'Οργανωμένη φιλοξενία Plesk, ασφάλεια Cloudflare, ενημερώσεις και συνεχής φροντίδα.',
    },
  },
  {
    id: 'not-sure-yet',
    label: {
      en: "I'm not sure yet",
      el: 'Δεν είμαι σίγουρος/η ακόμα',
    },
    description: {
      en: 'Help me explore which combination of services fits my goals.',
      el: 'Βοηθήστε με να ανακαλύψω ποιος συνδυασμός υπηρεσιών ταιριάζει στους στόχους μου.',
    },
  },
];

export const FINDER_PRIORITY_OPTIONS: ConfigurableInquiryOption<FinderPriorityId>[] =
  [
    {
      id: 'launch-new-idea',
      label: {
        en: 'Launch a new idea',
        el: 'Λανσάρισμα μιας νέας ιδέας',
      },
      description: {
        en: 'Establish a strong visual and technical foundation from day one.',
        el: 'Δημιουργία ισχυρής οπτικής και τεχνικής βάσης από την πρώτη μέρα.',
      },
    },
    {
      id: 'improve-existing-experience',
      label: {
        en: 'Improve an existing experience',
        el: 'Αναβάθμιση υπάρχουσας εμπειρίας',
      },
      description: {
        en: 'Modernize structure, speed, clarity, and mobile responsiveness.',
        el: 'Εκσυγχρονισμός δομής, ταχύτητας, σαφήνειας και απόδοσης σε κινητά.',
      },
    },
    {
      id: 'build-something-custom',
      label: {
        en: 'Build something custom',
        el: 'Υλοποίηση μιας custom λύσης',
      },
      description: {
        en: 'Tailored architecture and workflows beyond standard templates.',
        el: 'Εξειδικευμένη αρχιτεκτονική και ροές εργασίας πέρα από έτοιμα πρότυπα.',
      },
    },
    {
      id: 'refresh-existing-brand',
      label: {
        en: 'Refresh an existing brand',
        el: 'Ανανέωση υπάρχουσας ταυτότητας',
      },
      description: {
        en: 'Refine logo, typography, and visual consistency across channels.',
        el: 'Εξέλιξη λογοτύπου, τυπογραφίας και οπτικής συνέπειας σε όλα τα μέσα.',
      },
    },
    {
      id: 'improve-usability',
      label: {
        en: 'Improve usability',
        el: 'Βελτίωση ευχρηστίας (UX/UI)',
      },
      description: {
        en: 'Simplify navigation and complex user journeys for real audiences.',
        el: 'Απλοποίηση πλοήγησης και σύνθετων λειτουργιών για τους χρήστες σας.',
      },
    },
    {
      id: 'create-engaging-interactions',
      label: {
        en: 'Create engaging interactions',
        el: 'Δημιουργία ελκυστικής αλληλεπίδρασης',
      },
      description: {
        en: 'Interactive storytelling, gameplay mechanics, and memorable motion.',
        el: 'Διαδραστική αφήγηση, μηχανισμοί παιχνιδιού και προσεγμένη κίνηση.',
      },
    },
    {
      id: 'support-maintain-systems',
      label: {
        en: 'Support and maintain existing systems',
        el: 'Υποστήριξη & συντήρηση συστημάτων',
      },
      description: {
        en: 'Reliable hosting, security updates, and long-term technical care.',
        el: 'Αξιόπιστη φιλοξενία, ενημερώσεις ασφαλείας και μακροχρόνια τεχνική φροντίδα.',
      },
    },
  ];

export const INQUIRY_SERVICE_OPTIONS: ConfigurableInquiryOption<InquiryServiceSelectionId>[] =
  [
    {
      id: 'web-design-dev',
      label: {
        en: 'Website / E-commerce',
        el: 'Ιστοσελίδα / E-shop',
      },
      description: {
        en: 'Custom responsive websites, corporate platforms, and online stores.',
        el: 'Custom responsive ιστοσελίδες, εταιρικές πλατφόρμες και ηλεκτρονικά καταστήματα.',
      },
    },
    {
      id: 'branding-identity',
      label: {
        en: 'Branding / Visual Identity',
        el: 'Branding / Οπτική Ταυτότητα',
      },
      description: {
        en: 'Logo design, visual identity systems, print & brand guidelines.',
        el: 'Σχεδιασμός λογοτύπου, συστήματα ταυτότητας, έντυπα & οδηγοί εφαρμογής.',
      },
    },
    {
      id: 'web-applications',
      label: {
        en: 'Application / Digital Product',
        el: 'Εφαρμογή / Ψηφιακό Προϊόν',
      },
      description: {
        en: 'Web apps, specialized UI/UX interfaces, dashboards & prototypes.',
        el: 'Διαδικτυακές εφαρμογές, εξειδικευμένο UI/UX, dashboards & πρωτότυπα.',
      },
    },
    {
      id: 'games-interactive',
      label: {
        en: 'Game / Interactive Experience',
        el: 'Παιχνίδι / Διαδραστική Εμπειρία',
      },
      description: {
        en: 'Game design, Unity development, gamification & interactive media.',
        el: 'Game design, ανάπτυξη σε Unity, gamification & διαδραστικές εμπειρίες.',
      },
    },
    {
      id: 'digital-strategy-growth',
      label: {
        en: 'Digital Strategy / Marketing',
        el: 'Ψηφιακή Στρατηγική / SEO & Περιεχόμενο',
      },
      description: {
        en: 'Technical SEO, content architecture, copywriting & analytics.',
        el: 'Τεχνικό SEO, δομή περιεχομένου, κειμενογράφηση & Analytics.',
      },
    },
    {
      id: 'hosting-maintenance-support',
      label: {
        en: 'Hosting / Support',
        el: 'Φιλοξενία / Τεχνική Υποστήριξη',
      },
      description: {
        en: 'Managed hosting, Cloudflare security, maintenance & ongoing care.',
        el: 'Οργανωμένη φιλοξενία, ασφάλεια Cloudflare, συντήρηση & τεχνική φροντίδα.',
      },
    },
    {
      id: 'other',
      label: {
        en: 'Something Else',
        el: 'Κάτι Άλλο',
      },
      description: {
        en: 'A multi-disciplinary collaboration or custom creative brief.',
        el: 'Μια πολυθεματική συνεργασία ή ειδικό δημιουργικό project.',
      },
    },
  ];

/**
 * Configurable inquiry budget categories (not published service prices or automated quotes).
 */
export const INQUIRY_BUDGET_OPTIONS: ConfigurableInquiryOption<BudgetRangeId>[] =
  [
    {
      id: 'under-1k',
      label: {
        en: 'Under €1,000',
        el: 'Έως €1.000',
      },
      description: {
        en: 'Focused scope or standalone deliverable',
        el: 'Εστιασμένο αντικείμενο ή μεμονωμένο παραδοτέο',
      },
    },
    {
      id: '1k-3k',
      label: {
        en: '€1,000–€3,000',
        el: '€1.000–€3.000',
      },
      description: {
        en: 'Standard brand identity or custom website',
        el: 'Οπτική ταυτότητα ή custom εταιρική ιστοσελίδα',
      },
    },
    {
      id: '3k-5k',
      label: {
        en: '€3,000–€5,000',
        el: '€3.000–€5.000',
      },
      description: {
        en: 'Comprehensive website, e-shop, or multi-discipline launch',
        el: 'Ολοκληρωμένη ιστοσελίδα, e-shop ή συνδυαστικό έργο',
      },
    },
    {
      id: '5k-10k',
      label: {
        en: '€5,000–€10,000',
        el: '€5.000–€10.000',
      },
      description: {
        en: 'Custom digital product, web application, or interactive build',
        el: 'Ψηφιακό προϊόν, διαδικτυακή εφαρμογή ή διαδραστικό σύστημα',
      },
    },
    {
      id: '10k-plus',
      label: {
        en: '€10,000+',
        el: '€10.000+',
      },
      description: {
        en: 'Large-scale platform, game, or long-term partnership',
        el: 'Πλατφόρμα μεγάλης κλίμακας, παιχνίδι ή μακροχρόνια συνεργασία',
      },
    },
    {
      id: 'not-sure',
      label: {
        en: 'Not sure / Prefer to discuss',
        el: 'Δεν είμαι σίγουρος/η · Προτιμώ να το συζητήσουμε',
      },
      description: {
        en: 'We can help define a realistic scope together',
        el: 'Μπορούμε να εκτιμήσουμε μαζί το εύρος του έργου',
      },
    },
  ];

export const INQUIRY_TIMELINE_OPTIONS: ConfigurableInquiryOption<TimelineOptionId>[] =
  [
    {
      id: 'asap',
      label: {
        en: 'As soon as possible',
        el: 'Το συντομότερο δυνατό',
      },
      description: {
        en: 'Ready to begin immediately',
        el: 'Έτοιμοι για άμεση έναρξη',
      },
    },
    {
      id: '1-3-months',
      label: {
        en: 'Within 1–3 months',
        el: 'Εντός 1–3 μηνών',
      },
      description: {
        en: 'Target launch or milestone in the coming quarter',
        el: 'Στόχος ολοκλήρωσης μέσα στο επόμενο τρίμηνο',
      },
    },
    {
      id: '3-6-months',
      label: {
        en: 'Within 3–6 months',
        el: 'Εντός 3–6 μηνών',
      },
      description: {
        en: 'Planned ahead with room for discovery and iteration',
        el: 'Προγραμματισμός με άνετο χρόνο μελέτης και υλοποίησης',
      },
    },
    {
      id: 'flexible',
      label: {
        en: 'Flexible / Exploring',
        el: 'Ευέλικτο χρονοδιάγραμμα / Διερεύνηση',
      },
      description: {
        en: 'No fixed deadline yet',
        el: 'Χωρίς αυστηρή προθεσμία προς το παρόν',
      },
    },
  ];

export const PROJECT_ORIGIN_OPTIONS: ConfigurableInquiryOption<ProjectOriginType>[] =
  [
    {
      id: 'new-idea',
      label: {
        en: 'New idea or venture',
        el: 'Νέα ιδέα ή νέο εγχείρημα',
      },
      description: {
        en: 'Starting from scratch',
        el: 'Ξεκίνημα από την αρχή',
      },
    },
    {
      id: 'existing-project',
      label: {
        en: 'Existing website, brand, or product',
        el: 'Υπάρχουσα ιστοσελίδα, brand ή προϊόν',
      },
      description: {
        en: 'Redesigning, expanding, or supporting an existing asset',
        el: 'Ανανέωση, επέκταση ή υποστήριξη υπάρχοντος έργου',
      },
    },
  ];

const VALID_SERVICE_IDS = new Set<string>(
  INQUIRY_SERVICE_OPTIONS.map((o) => o.id)
);
const VALID_BUDGET_IDS = new Set<string>(
  INQUIRY_BUDGET_OPTIONS.map((o) => o.id)
);
const VALID_TIMELINE_IDS = new Set<string>(
  INQUIRY_TIMELINE_OPTIONS.map((o) => o.id)
);
const VALID_ORIGIN_IDS = new Set<string>([
  'new-idea',
  'existing-project',
  'not-specified',
]);
const VALID_SOURCES = new Set<InquiryEntrySource>([
  'homepage-cta',
  'service-finder',
  'services-finder',
  'services-card',
  'services-page',
  'contact-page',
  'direct-contact',
  'portfolio-project',
  'rainbyte-orb',
]);

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidOptionalUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.length > 300) return false;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return false;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.') &&
      parsed.hostname.length >= 4
    );
  } catch {
    return false;
  }
}

export function isValidOptionalPhone(rawPhone: string): boolean {
  const trimmed = rawPhone.trim();
  if (!trimmed) return true;
  if (trimmed.length < 6 || trimmed.length > 30) return false;
  return /^[0-9+\-().\s]{6,30}$/.test(trimmed);
}

export interface ValidationErrors {
  selectedServices?: string;
  projectDescription?: string;
  referenceUrl?: string;
  desiredOutcomes?: string;
  budgetRange?: string;
  timeline?: string;
  contactName?: string;
  contactEmail?: string;
  company?: string;
  phone?: string;
  privacyConsentAccepted?: string;
  referenceProjectId?: string;
  general?: string;
}

const ERROR_MESSAGES: Record<
  Language,
  Record<keyof ValidationErrors, string>
> = {
  en: {
    selectedServices: 'Please select at least one service area.',
    projectDescription:
      'Please share a brief description of your project (at least 15 characters).',
    referenceUrl: 'Please enter a valid website or reference URL (e.g. https://example.com).',
    desiredOutcomes: 'Desired outcomes must be 1,000 characters or fewer.',
    budgetRange: 'Please select a valid budget range option.',
    timeline: 'Please select a valid timeline option.',
    contactName: 'Please enter your full name (2–120 characters).',
    contactEmail: 'Please enter a valid email address.',
    company: 'Company / organization name must be 120 characters or fewer.',
    phone: 'Please enter a valid telephone number.',
    privacyConsentAccepted:
      'Please confirm that you consent to the processing of your inquiry details so we can respond to your request.',
    referenceProjectId: 'Selected reference project is not valid.',
    general: 'Please review the highlighted fields before continuing.',
  },
  el: {
    selectedServices: 'Παρακαλούμε επιλέξτε τουλάχιστον έναν τομέα υπηρεσιών.',
    projectDescription:
      'Παρακαλούμε γράψτε μια σύντομη περιγραφή του έργου σας (τουλάχιστον 15 χαρακτήρες).',
    referenceUrl:
      'Παρακαλούμε εισαγάγετε μια έγκυρη διεύθυνση URL (π.χ. https://example.gr).',
    desiredOutcomes:
      'Οι επιθυμητοί στόχοι δεν μπορούν να υπερβαίνουν τους 1.000 χαρακτήρες.',
    budgetRange: 'Παρακαλούμε επιλέξτε ένα έγκυρο εύρος προϋπολογισμού.',
    timeline: 'Παρακαλούμε επιλέξτε ένα έγκυρο χρονοδιάγραμμα.',
    contactName: 'Παρακαλούμε συμπληρώστε το ονοματεπώνυμό σας (2–120 χαρακτήρες).',
    contactEmail: 'Παρακαλούμε συμπληρώστε μια έγκυρη διεύθυνση email.',
    company: 'Η επωνυμία δεν μπορεί να υπερβαίνει τους 120 χαρακτήρες.',
    phone: 'Παρακαλούμε εισαγάγετε έναν έγκυρο αριθμό τηλεφώνου.',
    privacyConsentAccepted:
      'Παρακαλούμε επιβεβαιώστε τη συγκατάθεσή σας για την επεξεργασία των στοιχείων του αιτήματός σας ώστε να επικοινωνήσουμε μαζί σας.',
    referenceProjectId: 'Το επιλεγμένο έργο αναφοράς δεν είναι έγκυρο.',
    general: 'Παρακαλούμε ελέγξτε τα επισημασμένα πεδία πριν συνεχίσετε.',
  },
};

export function validateStep1Services(
  selectedServices: InquiryServiceSelectionId[],
  language: Language = 'en'
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (
    !Array.isArray(selectedServices) ||
    selectedServices.length === 0 ||
    !selectedServices.every((s) => VALID_SERVICE_IDS.has(s))
  ) {
    errors.selectedServices = ERROR_MESSAGES[language].selectedServices;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateStep2Details(
  data: {
    projectDescription: string;
    referenceUrl?: string;
    desiredOutcomes?: string;
  },
  language: Language = 'en'
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const desc = (data.projectDescription || '').trim();
  if (desc.length < 15 || desc.length > 4000) {
    errors.projectDescription = ERROR_MESSAGES[language].projectDescription;
  }

  if (data.referenceUrl && !isValidOptionalUrl(data.referenceUrl)) {
    errors.referenceUrl = ERROR_MESSAGES[language].referenceUrl;
  }

  if (data.desiredOutcomes && data.desiredOutcomes.trim().length > 1000) {
    errors.desiredOutcomes = ERROR_MESSAGES[language].desiredOutcomes;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateStep3BudgetTimeline(
  data: {
    budgetRange?: BudgetRangeId;
    timeline?: TimelineOptionId;
  },
  language: Language = 'en'
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (data.budgetRange && !VALID_BUDGET_IDS.has(data.budgetRange)) {
    errors.budgetRange = ERROR_MESSAGES[language].budgetRange;
  }
  if (data.timeline && !VALID_TIMELINE_IDS.has(data.timeline)) {
    errors.timeline = ERROR_MESSAGES[language].timeline;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateStep4Contact(
  data: {
    contactName: string;
    contactEmail: string;
    company?: string;
    phone?: string;
    privacyConsentAccepted: boolean;
  },
  language: Language = 'en'
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const name = (data.contactName || '').trim();
  if (name.length < 2 || name.length > 120) {
    errors.contactName = ERROR_MESSAGES[language].contactName;
  }

  if (!isValidEmailAddress(data.contactEmail || '')) {
    errors.contactEmail = ERROR_MESSAGES[language].contactEmail;
  }

  if (data.company && data.company.trim().length > 120) {
    errors.company = ERROR_MESSAGES[language].company;
  }

  if (data.phone && !isValidOptionalPhone(data.phone)) {
    errors.phone = ERROR_MESSAGES[language].phone;
  }

  if (data.privacyConsentAccepted !== true) {
    errors.privacyConsentAccepted =
      ERROR_MESSAGES[language].privacyConsentAccepted;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Full payload validation for both client review and server-side `/api/inquiries` ingestion.
 */
export function validateFullInquiryPayload(
  rawPayload: unknown,
  publishedProjectsOrIds: Project[] | Set<string>,
  language: Language = 'en'
): {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: InquirySubmissionRequest;
} {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return {
      valid: false,
      errors: { general: ERROR_MESSAGES[language].general },
    };
  }

  const payload = rawPayload as Partial<InquirySubmissionRequest>;
  const lang: Language = payload.language === 'el' ? 'el' : language;

  const stringFields = [
    'idempotencyKey', 'projectDescription', 'referenceUrl', 'desiredOutcomes',
    'contactName', 'contactEmail', 'company', 'phone', 'referenceProjectId',
    'budgetRange', 'timeline', 'source', 'projectOrigin',
  ] as const;
  const finder = payload.serviceFinderAnswers;
  if (stringFields.some((field) => payload[field] !== undefined && typeof payload[field] !== 'string') ||
      (payload.selectedServices !== undefined && !Array.isArray(payload.selectedServices)) ||
      (finder !== undefined && (!finder || typeof finder !== 'object' || Array.isArray(finder) ||
        (finder.needs !== undefined && !Array.isArray(finder.needs)) ||
        (finder.priorities !== undefined && !Array.isArray(finder.priorities))))) {
    return { valid: false, errors: { general: ERROR_MESSAGES[lang].general } };
  }

  const publishedIds: Set<string> = Array.isArray(publishedProjectsOrIds)
    ? new Set(
        publishedProjectsOrIds
          .filter((p) => isProjectPublished(p))
          .map((p) => p.id)
      )
    : publishedProjectsOrIds;

  const step1 = validateStep1Services(payload.selectedServices || [], lang);
  const step2 = validateStep2Details(
    {
      projectDescription: payload.projectDescription || '',
      referenceUrl: payload.referenceUrl,
      desiredOutcomes: payload.desiredOutcomes,
    },
    lang
  );
  const step3 = validateStep3BudgetTimeline(
    {
      budgetRange: payload.budgetRange,
      timeline: payload.timeline,
    },
    lang
  );
  const step4 = validateStep4Contact(
    {
      contactName: payload.contactName || '',
      contactEmail: payload.contactEmail || '',
      company: payload.company,
      phone: payload.phone,
      privacyConsentAccepted: payload.privacyConsentAccepted === true,
    },
    lang
  );

  const errors: Record<string, string> = {
    ...step1.errors,
    ...step2.errors,
    ...step3.errors,
    ...step4.errors,
  };

  const idempotencyKey = (payload.idempotencyKey || '').trim();
  if (
    !/^[a-zA-Z0-9_-]{6,128}$/.test(idempotencyKey)
  ) {
    errors.general = ERROR_MESSAGES[lang].general;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const uniqueServices = Array.from(
    new Set(payload.selectedServices || [])
  ) as InquiryServiceSelectionId[];

  const source: InquiryEntrySource = VALID_SOURCES.has(
    payload.source as InquiryEntrySource
  )
    ? (payload.source as InquiryEntrySource)
    : 'contact-page';

  const projectOrigin: ProjectOriginType =
    payload.projectOrigin && VALID_ORIGIN_IDS.has(payload.projectOrigin)
      ? payload.projectOrigin
      : 'not-specified';

  // Only keep referenceProjectId if it matches a published project (strips draft project IDs)
  const validReferenceProjectId =
    payload.referenceProjectId &&
    publishedIds.has(payload.referenceProjectId.trim())
      ? payload.referenceProjectId.trim()
      : undefined;

  const sanitized: InquirySubmissionRequest = {
    idempotencyKey,
    source,
    selectedServices: uniqueServices,
    ...(payload.serviceFinderAnswers
      ? {
          serviceFinderAnswers: {
            needs: (payload.serviceFinderAnswers.needs || [])
              .filter((value) => FINDER_NEED_OPTIONS.some((option) => option.id === value)).slice(0, 7),
            priorities: (payload.serviceFinderAnswers.priorities || [])
              .filter((value) => FINDER_PRIORITY_OPTIONS.some((option) => option.id === value)).slice(0, 7),
          },
        }
      : {}),
    ...(validReferenceProjectId
      ? { referenceProjectId: validReferenceProjectId }
      : {}),
    projectDescription: (payload.projectDescription || '')
      .trim()
      .slice(0, 4000),
    ...(payload.referenceUrl && payload.referenceUrl.trim()
      ? { referenceUrl: payload.referenceUrl.trim().slice(0, 300) }
      : {}),
    ...(payload.desiredOutcomes && payload.desiredOutcomes.trim()
      ? { desiredOutcomes: payload.desiredOutcomes.trim().slice(0, 1000) }
      : {}),
    projectOrigin,
    ...(payload.budgetRange ? { budgetRange: payload.budgetRange } : {}),
    ...(payload.timeline ? { timeline: payload.timeline } : {}),
    contactName: (payload.contactName || '').trim().slice(0, 120),
    contactEmail: (payload.contactEmail || '')
      .trim()
      .toLowerCase()
      .slice(0, 160),
    ...(payload.company && payload.company.trim()
      ? { company: payload.company.trim().slice(0, 120) }
      : {}),
    ...(payload.phone && payload.phone.trim()
      ? { phone: payload.phone.trim().slice(0, 30) }
      : {}),
    privacyConsentAccepted: true,
    marketingConsentAccepted: Boolean(payload.marketingConsentAccepted),
    consentVersion: CONSENT_VERSION,
    language: lang,
  };

  return {
    valid: true,
    errors: {},
    sanitized,
  };
}

export function getServiceLabelById(
  id: InquiryServiceSelectionId,
  language: Language
): string {
  const found = INQUIRY_SERVICE_OPTIONS.find((o) => o.id === id);
  return found ? found.label[language] : id;
}

export function getBudgetLabelById(
  id: BudgetRangeId | undefined,
  language: Language
): string | null {
  if (!id) return null;
  const found = INQUIRY_BUDGET_OPTIONS.find((o) => o.id === id);
  return found ? found.label[language] : null;
}

export function getTimelineLabelById(
  id: TimelineOptionId | undefined,
  language: Language
): string | null {
  if (!id) return null;
  const found = INQUIRY_TIMELINE_OPTIONS.find((o) => o.id === id);
  return found ? found.label[language] : null;
}
