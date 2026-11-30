import {
  CanonicalServiceId,
  FinderNeedId,
  FinderPriorityId,
  InquiryServiceSelectionId,
  ServiceFinderAnswers,
  ServiceFinderRecommendation,
  ServiceRecommendationItem,
} from '../types/inquiry';
import { Language, Project, ProjectCategoryKey } from '../types/portfolio';
import { PUBLISHED_PROJECTS, SERVICES, SERVICES_EL } from '../data/projects';
import { getProjectCategories, getPublishedProjects } from './portfolioExplorer';

export const CANONICAL_SERVICE_ORDER: CanonicalServiceId[] = [
  'web-design-dev',
  'branding-identity',
  'web-applications',
  'games-interactive',
  'digital-strategy-growth',
  'hosting-maintenance-support',
];

interface NeedRule {
  primary: Partial<Record<CanonicalServiceId, number>>;
  complementary: Partial<Record<CanonicalServiceId, number>>;
  suggestedPriorities: FinderPriorityId[];
}

/**
 * Centralized deterministic scoring weights for Step 1 ("What are you looking to create?").
 * Primary weights (32-36) ensure explicit user need selections always anchor the primary recommendation.
 */
export const FINDER_NEED_RULES: Record<FinderNeedId, NeedRule> = {
  'new-website-ecommerce': {
    primary: { 'web-design-dev': 36 },
    complementary: {
      'branding-identity': 14,
      'digital-strategy-growth': 12,
      'hosting-maintenance-support': 8,
    },
    suggestedPriorities: [
      'launch-new-idea',
      'improve-existing-experience',
      'improve-usability',
      'build-something-custom',
    ],
  },
  'brand-visual-identity': {
    primary: { 'branding-identity': 36 },
    complementary: {
      'web-design-dev': 14,
      'digital-strategy-growth': 10,
    },
    suggestedPriorities: [
      'launch-new-idea',
      'refresh-existing-brand',
      'build-something-custom',
    ],
  },
  'custom-app-product': {
    primary: { 'web-applications': 36 },
    complementary: {
      'web-design-dev': 15,
      'branding-identity': 10,
      'hosting-maintenance-support': 8,
    },
    suggestedPriorities: [
      'build-something-custom',
      'improve-usability',
      'launch-new-idea',
    ],
  },
  'game-interactive': {
    primary: { 'games-interactive': 36 },
    complementary: {
      'web-applications': 14,
      'branding-identity': 10,
    },
    suggestedPriorities: [
      'create-engaging-interactions',
      'launch-new-idea',
      'build-something-custom',
    ],
  },
  'improve-existing-presence': {
    primary: {
      'web-design-dev': 26,
      'digital-strategy-growth': 24,
    },
    complementary: {
      'branding-identity': 14,
      'hosting-maintenance-support': 10,
    },
    suggestedPriorities: [
      'improve-existing-experience',
      'improve-usability',
      'refresh-existing-brand',
    ],
  },
  'hosting-maintenance-support': {
    primary: { 'hosting-maintenance-support': 36 },
    complementary: {
      'web-design-dev': 14,
      'digital-strategy-growth': 10,
    },
    suggestedPriorities: [
      'support-maintain-systems',
      'improve-existing-experience',
      'improve-usability',
    ],
  },
  'not-sure-yet': {
    primary: {
      'web-design-dev': 16,
      'branding-identity': 14,
      'digital-strategy-growth': 14,
    },
    complementary: {
      'web-applications': 10,
    },
    suggestedPriorities: [
      'launch-new-idea',
      'improve-existing-experience',
      'refresh-existing-brand',
      'build-something-custom',
    ],
  },
};

/**
 * Centralized deterministic scoring weights for Step 2 ("What matters most?").
 */
export const FINDER_PRIORITY_WEIGHTS: Record<
  FinderPriorityId,
  Partial<Record<CanonicalServiceId, number>>
> = {
  'launch-new-idea': {
    'branding-identity': 11,
    'web-design-dev': 11,
    'digital-strategy-growth': 8,
    'web-applications': 7,
  },
  'improve-existing-experience': {
    'web-design-dev': 12,
    'digital-strategy-growth': 11,
    'web-applications': 8,
    'hosting-maintenance-support': 6,
  },
  'build-something-custom': {
    'web-applications': 14,
    'web-design-dev': 11,
    'games-interactive': 8,
  },
  'refresh-existing-brand': {
    'branding-identity': 16,
    'web-design-dev': 9,
    'digital-strategy-growth': 7,
  },
  'improve-usability': {
    'web-applications': 12,
    'web-design-dev': 12,
    'digital-strategy-growth': 6,
  },
  'create-engaging-interactions': {
    'games-interactive': 16,
    'web-applications': 10,
    'web-design-dev': 8,
  },
  'support-maintain-systems': {
    'hosting-maintenance-support': 18,
    'web-design-dev': 9,
  },
};

/**
 * Maps canonical Rainbyte Studio services to portfolio project categories and specific verified project IDs.
 */
const SERVICE_TO_PROJECT_CATEGORIES: Record<
  CanonicalServiceId,
  ProjectCategoryKey[]
> = {
  'web-design-dev': ['web'],
  'branding-identity': ['branding'],
  'web-applications': ['applications'],
  'games-interactive': ['interactive'],
  'digital-strategy-growth': ['web'],
  'hosting-maintenance-support': ['web'],
};

const SERVICE_REASONS: Record<
  CanonicalServiceId,
  Record<Language, string>
> = {
  'web-design-dev': {
    en: 'Covers custom responsive websites, clear content architecture, and e-commerce storefronts tailored to your goals.',
    el: 'Καλύπτει τον σχεδιασμό και την ανάπτυξη custom responsive ιστοσελίδων, τη δομή περιεχομένου και τα ηλεκτρονικά καταστήματα (e-shops).',
  },
  'branding-identity': {
    en: 'Establishes a distinctive logomark, typography system, color palette, and cohesive visual identity across print and digital touchpoints.',
    el: 'Δημιουργεί ένα αναγνωρίσιμο λογότυπο, τυπογραφικό σύστημα, χρωματική παλέτα και συνεκτική οπτική ταυτότητα για ψηφιακά και έντυπα μέσα.',
  },
  'web-applications': {
    en: 'Focuses on custom web applications, specialized control interfaces, interactive prototypes, and user-centered digital product workflows.',
    el: 'Εστιάζει σε custom διαδικτυακές εφαρμογές, εξειδικευμένες διεπαφές ελέγχου, διαδραστικά πρωτότυπα και ψηφιακά προϊόντα.',
  },
  'games-interactive': {
    en: 'Brings together game design, gameplay mechanics, interactive prototypes, and engaging cross-platform experiences.',
    el: 'Συνδυάζει τον σχεδιασμό παιχνιδιών (Game Design), τους μηχανισμούς gameplay και τις διαδραστικές ψηφιακές εμπειρίες.',
  },
  'digital-strategy-growth': {
    en: 'Supports your launch or redesign with technical SEO foundations, structured copywriting, content hierarchy, and analytics setup.',
    el: 'Υποστηρίζει την ψηφιακή σας παρουσία με τεχνική δομή SEO, κειμενογράφηση (copywriting), αρχιτεκτονική περιεχομένου και Analytics.',
  },
  'hosting-maintenance-support': {
    en: 'Provides managed Plesk hosting, Cloudflare security and acceleration, regular software updates, and direct technical care.',
    el: 'Παρέχει οργανωμένη φιλοξενία (Plesk), προστασία και επιτάχυνση μέσω Cloudflare, τακτική συντήρηση και άμεση τεχνική υποστήριξη.',
  },
};

function getServiceMetadata(serviceId: CanonicalServiceId): {
  title: Record<Language, string>;
  headline: Record<Language, string>;
  capabilities: Record<Language, string[]>;
  relatedProjectIds: string[];
} {
  const enService = SERVICES.find((s) => s.id === serviceId) || SERVICES[0];
  const elService =
    SERVICES_EL.find((s) => s.id === serviceId) || SERVICES_EL[0];

  return {
    title: {
      en: enService.title,
      el: elService.title,
    },
    headline: {
      en: enService.headline,
      el: elService.headline,
    },
    capabilities: {
      en: enService.capabilities,
      el: elService.capabilities,
    },
    relatedProjectIds: enService.relatedProjects.map((r) => r.id),
  };
}

/**
 * Returns suggested Step 2 priority IDs based on the user's selected Step 1 needs.
 * Used to highlight the most relevant priorities without hiding other valid options.
 */
export function getSuggestedPrioritiesForNeeds(
  needs: FinderNeedId[]
): FinderPriorityId[] {
  if (needs.length === 0) {
    return [
      'launch-new-idea',
      'improve-existing-experience',
      'build-something-custom',
    ];
  }
  const set = new Set<FinderPriorityId>();
  for (const need of needs) {
    const rule = FINDER_NEED_RULES[need];
    if (rule) {
      for (const p of rule.suggestedPriorities) {
        set.add(p);
      }
    }
  }
  return Array.from(set);
}

/**
 * Selects up to `limit` genuinely relevant published portfolio projects for a set of recommended services.
 * Strictly filters against published projects (`isProjectPublished`) and never invents or pads unrelated items.
 */
export function getRelevantProjectsForServices(
  serviceIds: CanonicalServiceId[],
  projects: Project[] = PUBLISHED_PROJECTS,
  limit = 3
): Project[] {
  const publishedPool = getPublishedProjects(projects);
  if (serviceIds.length === 0 || publishedPool.length === 0) {
    return [];
  }

  const primaryServiceId = serviceIds[0];
  const primaryMeta = getServiceMetadata(primaryServiceId);
  const allExplicitIds = new Set<string>();
  const primaryExplicitIds = new Set<string>(primaryMeta.relatedProjectIds);

  for (const sid of serviceIds) {
    const meta = getServiceMetadata(sid);
    meta.relatedProjectIds.forEach((id) => allExplicitIds.add(id));
  }

  const targetCategories = new Set<ProjectCategoryKey>();
  for (const sid of serviceIds) {
    for (const cat of SERVICE_TO_PROJECT_CATEGORIES[sid] || []) {
      targetCategories.add(cat);
    }
  }

  const scored: { project: Project; score: number; index: number }[] = [];

  publishedPool.forEach((project, index) => {
    let score = 0;
    const projCats = getProjectCategories(project);

    if (primaryExplicitIds.has(project.id)) {
      score += 50;
    } else if (allExplicitIds.has(project.id)) {
      score += 30;
    }

    const primaryCategories =
      SERVICE_TO_PROJECT_CATEGORIES[primaryServiceId] || [];
    if (projCats.some((c) => primaryCategories.includes(c))) {
      score += 20;
    } else if (projCats.some((c) => targetCategories.has(c))) {
      score += 10;
    }

    if (score > 0) {
      if (project.featured) {
        score += 4;
      }
      scored.push({ project, score, index });
    }
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  return scored.slice(0, limit).map((item) => item.project);
}

/**
 * Deterministic, explainable rules-based recommendation engine for the Interactive Service Finder.
 */
export function computeServiceRecommendations(
  answers: ServiceFinderAnswers,
  projects: Project[] = PUBLISHED_PROJECTS
): ServiceFinderRecommendation {
  const effectiveNeeds: FinderNeedId[] =
    answers.needs.length > 0 ? answers.needs : ['not-sure-yet'];
  const priorities = answers.priorities || [];

  const isUncertainIntent =
    effectiveNeeds.length === 1 && effectiveNeeds[0] === 'not-sure-yet';

  // Ignore 'not-sure-yet' if the user also selected concrete needs alongside it
  const concreteNeeds =
    effectiveNeeds.length > 1
      ? effectiveNeeds.filter((n) => n !== 'not-sure-yet')
      : effectiveNeeds;

  const scores: Record<CanonicalServiceId, number> = {
    'web-design-dev': 0,
    'branding-identity': 0,
    'web-applications': 0,
    'games-interactive': 0,
    'digital-strategy-growth': 0,
    'hosting-maintenance-support': 0,
  };

  const matchedNeedsByService: Record<CanonicalServiceId, Set<FinderNeedId>> = {
    'web-design-dev': new Set(),
    'branding-identity': new Set(),
    'web-applications': new Set(),
    'games-interactive': new Set(),
    'digital-strategy-growth': new Set(),
    'hosting-maintenance-support': new Set(),
  };

  const matchedPrioritiesByService: Record<
    CanonicalServiceId,
    Set<FinderPriorityId>
  > = {
    'web-design-dev': new Set(),
    'branding-identity': new Set(),
    'web-applications': new Set(),
    'games-interactive': new Set(),
    'digital-strategy-growth': new Set(),
    'hosting-maintenance-support': new Set(),
  };

  // 1. Score Step 1 Needs (Primary & Complementary weights)
  concreteNeeds.forEach((needId, idx) => {
    const rule = FINDER_NEED_RULES[needId];
    if (!rule) return;

    // Slight order bonus for first selected need to break ties deterministically
    const orderBonus = idx === 0 ? 3 : 0;

    for (const [serviceKey, weight] of Object.entries(rule.primary)) {
      const sid = serviceKey as CanonicalServiceId;
      scores[sid] += (weight || 0) + orderBonus;
      matchedNeedsByService[sid].add(needId);
    }

    for (const [serviceKey, weight] of Object.entries(rule.complementary)) {
      const sid = serviceKey as CanonicalServiceId;
      scores[sid] += weight || 0;
    }
  });

  // 2. Score Step 2 Priorities
  priorities.forEach((priorityId) => {
    const weightMap = FINDER_PRIORITY_WEIGHTS[priorityId];
    if (!weightMap) return;

    for (const [serviceKey, weight] of Object.entries(weightMap)) {
      const sid = serviceKey as CanonicalServiceId;
      // When user is uncertain in Step 1, Step 2 priorities carry 1.5x weight to guide primary match
      const multiplier = isUncertainIntent ? 1.5 : 1;
      scores[sid] += Math.round((weight || 0) * multiplier);
      matchedPrioritiesByService[sid].add(priorityId);
    }
  });

  // 3. Rank services deterministically
  const rankedServices = [...CANONICAL_SERVICE_ORDER].sort((a, b) => {
    if (scores[b] !== scores[a]) {
      return scores[b] - scores[a];
    }
    return (
      CANONICAL_SERVICE_ORDER.indexOf(a) - CANONICAL_SERVICE_ORDER.indexOf(b)
    );
  });

  const buildRecommendationItem = (
    serviceId: CanonicalServiceId
  ): ServiceRecommendationItem => {
    const meta = getServiceMetadata(serviceId);
    return {
      serviceId,
      score: scores[serviceId],
      matchedNeeds: Array.from(matchedNeedsByService[serviceId]),
      matchedPriorities: Array.from(matchedPrioritiesByService[serviceId]),
      title: meta.title,
      headline: meta.headline,
      subtitle: meta.headline,
      reason: SERVICE_REASONS[serviceId],
      description: SERVICE_REASONS[serviceId],
      capabilities: meta.capabilities,
    };
  };

  const primaryServiceId = rankedServices[0];
  const primaryService = buildRecommendationItem(primaryServiceId);

  // Up to 2 complementary services with positive score, excluding primary
  const complementaryServiceIds = rankedServices
    .slice(1)
    .filter((sid) => scores[sid] >= 10)
    .slice(0, 2);

  const complementaryServices = complementaryServiceIds.map(
    buildRecommendationItem
  );

  // Build personalized bilingual explanation
  const explanation = buildRecommendationExplanation(
    primaryService,
    complementaryServices,
    isUncertainIntent
  );

  // Up to 3 genuinely relevant published portfolio projects
  const recommendedProjects = getRelevantProjectsForServices(
    [primaryServiceId, ...complementaryServiceIds],
    projects,
    3
  );

  // Preselect primary service + any additional service that directly matched an explicit Step 1 need
  const preselectedSet = new Set<InquiryServiceSelectionId>([primaryServiceId]);
  for (const sid of complementaryServiceIds) {
    if (matchedNeedsByService[sid].size > 0 && !isUncertainIntent) {
      preselectedSet.add(sid);
    }
  }

  return {
    primaryService,
    complementaryServices,
    explanation,
    recommendedProjects,
    preselectedInquiryServices: Array.from(preselectedSet),
    isUncertainIntent,
  };
}

function buildRecommendationExplanation(
  primary: ServiceRecommendationItem,
  complementary: ServiceRecommendationItem[],
  isUncertainIntent: boolean
): Record<Language, string> {
  const compTitlesEn = complementary.map((c) => c.title.en);
  const compTitlesEl = complementary.map((c) => c.title.el);

  if (isUncertainIntent) {
    return {
      en: `Based on your priorities, ${primary.title.en} is the clearest starting point to shape your scope${
        compTitlesEn.length > 0
          ? `, supported by ${compTitlesEn.join(' and ')} as your project evolves`
          : ''
      }. We can refine the exact combination together during an initial conversation.`,
      el: `Με βάση τις προτεραιότητές σας, η υπηρεσία «${primary.title.el}» αποτελεί την πιο ξεκάθαρη αφετηρία για να ορίσουμε το έργο σας${
        compTitlesEl.length > 0
          ? `, σε συνδυασμό με «${compTitlesEl.join('» και «')}»`
          : ''
      }. Μπορούμε να διαμορφώσουμε το ακριβές πλάνο μαζί στην πρώτη μας επικοινωνία.`,
    };
  }

  return {
    en: `${primary.title.en} directly addresses your core objective${
      compTitlesEn.length > 0
        ? `, while ${compTitlesEn.join(
            ' and '
          )} provide complementary foundation to ensure a cohesive result`
        : ''
    }.`,
    el: `Η υπηρεσία «${primary.title.el}» καλύπτει άμεσα τον κύριο στόχο σας${
      compTitlesEl.length > 0
        ? `, ενώ ${
            compTitlesEl.length === 1 ? 'η υπηρεσία' : 'οι υπηρεσίες'
          } «${compTitlesEl.join(
            '» και «'
          )}» λειτουργούν συμπληρωματικά για ένα ολοκληρωμένο αποτέλεσμα`
        : ''
    }.`,
  };
}

/**
 * Maps a published portfolio project's categories and metadata to relevant Smart Project Inquiry service IDs
 * for the "Start a Similar Project" workflow.
 */
export function getServicesForProject(
  project: Project
): InquiryServiceSelectionId[] {
  const categories = getProjectCategories(project);
  const services = new Set<InquiryServiceSelectionId>();

  for (const cat of categories) {
    if (cat === 'web') services.add('web-design-dev');
    if (cat === 'branding') services.add('branding-identity');
    if (cat === 'applications') services.add('web-applications');
    if (cat === 'interactive') services.add('games-interactive');
  }

  for (const srv of SERVICES) {
    if (srv.relatedProjects.some((rel) => rel.id === project.id)) {
      services.add(srv.id as InquiryServiceSelectionId);
    }
  }

  const techCorpus = project.technologies.join(' ').toLowerCase();
  if (techCorpus.includes('seo')) {
    services.add('digital-strategy-growth');
  }

  if (services.size === 0) {
    services.add('web-design-dev');
  }

  return Array.from(services);
}
