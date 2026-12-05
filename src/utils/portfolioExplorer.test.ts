import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {
  CONTACT_EMAILS,
  PROJECTS,
  PUBLISHED_PROJECTS,
  STUDIO_EMAIL,
  SUPPORT_EMAIL,
} from '../data/projects';
import type { Project } from '../types/portfolio';
import { SITE_CONTENT } from '../data/content';
import {
  auditPortfolioAssets,
  auditProjectAssets,
  buildContactFormMailtoUrl,
  buildExplorerUrl,
  filterAndSearchProjects,
  getAdjacentProjects,
  getCategoryCount,
  getContactRecipientForService,
  getEditorialGridItemLayout,
  getGalleryImageFitClass,
  getProjectCategories,
  getProjectCoverFitClass,
  getPublishedProjects,
  getRelatedProjects,
  getWorkMenuItems,
  isProjectPublished,
  parseExplorerRoute,
} from './portfolioExplorer';
import {
  computeServiceRecommendations,
  getRelevantProjectsForServices,
  getServicesForProject,
  getSuggestedPrioritiesForNeeds,
} from './serviceMatching';
import {
  CONSENT_VERSION,
  validateFullInquiryPayload,
  validateStep1Services,
  validateStep2Details,
  validateStep3BudgetTimeline,
  validateStep4Contact,
} from './inquiryValidation';
import {
  INQUIRY_RECIPIENT_EMAIL,
} from './inquirySubmission';
import { isValidWebhookDestinationUrl } from '../server/inquiryDelivery.ts';
import { processServerInquirySubmission, resetInquiryServerStoresForTesting } from '../server/inquirySubmission.ts';
import { createAppServer } from '../../server';
import {
  RETIRED_PROJECT_SLUGS,
  buildSitemapXml,
  getLegacyRedirect,
  getRouteMeta,
  getRouteStatus,
  getSitemapPaths,
  renderHeadForRoute,
} from '../seo/routeMeta.ts';
import { PRODUCT_COPY } from '../data/productCopy.ts';
import { CONSENT_COPY } from '../data/consentCopy.ts';
import { PRIVACY_COPY } from '../data/privacyCopy.ts';
import { CONSENT_STORAGE_KEY, GA_MEASUREMENT_ID, isAnalyticsHost, loadAnalytics, readConsent, sendWebVital } from '../analytics/analytics.ts';
import { formatAthensTime, formatAthensTimeManually, getAthensUtcOffsetHours } from './athensTime.ts';
import { localizePath, splitLocalePath } from '../seo/locale.ts';

function runPortfolioExplorerTests() {
  // Synthetic draft record. The public catalog currently holds no drafts, so
  // this fixture keeps the draft/published separation guarantees under test.
  const draftFixture: Project = {
    ...PROJECTS[0],
    id: 'draft-fixture',
    slug: 'draft-fixture',
    title: 'Draft Fixture',
    subtitle: 'Unpublished record used only by tests',
    visibility: 'draft',
    published: false,
    importStatus: 'manual_asset_needed',
    featured: false,
    coverImage: undefined,
    galleryImages: [],
    artKey: undefined,
    mediaKind: undefined,
  };
  const CATALOG: Project[] = [...PROJECTS, draftFixture];

  // 1. Portfolio Data Integrity & Draft / Published Separation
  assert.deepEqual(
    PROJECTS.map((p) => p.id),
    ['yillee', 'heyroq', 'alongby'],
    'Portfolio must contain exactly Yillee, Heyroq and Alongby'
  );
  assert.equal(PUBLISHED_PROJECTS.length, 3, 'Expected 3 published projects');
  assert.equal(getPublishedProjects(CATALOG).length, 3);
  assert.equal(isProjectPublished(draftFixture), false);
  assert.ok(!getPublishedProjects(CATALOG).some((p) => p.id === 'draft-fixture'));

  for (const pub of PUBLISHED_PROJECTS) {
    assert.equal(pub.visibility, 'published');
    assert.equal(pub.published, true);
    assert.equal(isProjectPublished(pub), true);
    assert.equal(pub.mediaKind, 'live-demo', `${pub.id} must use a live demo`);
    assert.equal(pub.artKey, pub.id, `${pub.id} demo key must match its id`);
    assert.equal(pub.coverImage, undefined, `${pub.id} must not reference a cover file`);
    assert.equal(pub.galleryImages.length, 0);
    assert.equal(pub.client, 'Rainbyte Studio', `${pub.id} is an in-house product`);
    assert.equal(pub.featured, true);
  }

  // Old portfolio entries must not survive anywhere in the catalog
  for (const removedId of ['playlab', 'physiathlon', 'agricare', 'nafsi-shipyard', 'creative-pencil']) {
    assert.ok(!PROJECTS.some((p) => p.id === removedId), `${removedId} must be removed`);
  }

  const yillee = PUBLISHED_PROJECTS.find((p) => p.id === 'yillee')!;
  const heyroq = PUBLISHED_PROJECTS.find((p) => p.id === 'heyroq')!;
  const alongby = PUBLISHED_PROJECTS.find((p) => p.id === 'alongby')!;

  // 2. Dynamic Multi-Category Mapping & Counts (Published Projects Only)
  assert.equal(getCategoryCount(CATALOG, 'all'), 3);
  assert.equal(getCategoryCount(CATALOG, 'applications'), 3);
  assert.equal(getCategoryCount(CATALOG, 'web'), 1);
  assert.equal(getCategoryCount(CATALOG, 'interactive'), 1);
  assert.equal(getCategoryCount(CATALOG, 'branding'), 0);
  assert.deepEqual(getProjectCategories(alongby), ['applications', 'web']);
  assert.deepEqual(getProjectCategories(heyroq), ['applications', 'interactive']);

  // 3. Filtering & Bilingual Search (Excludes Draft Projects)
  assert.equal(filterAndSearchProjects(CATALOG, 'applications', '').length, 3);
  assert.equal(filterAndSearchProjects(CATALOG, 'all', 'draft fixture').length, 0);

  const yilleeSearch = filterAndSearchProjects(CATALOG, 'all', '   YiLLeE   ');
  assert.equal(yilleeSearch.length, 1);
  assert.equal(yilleeSearch[0].id, 'yillee');

  const whitespaceOnlySearch = filterAndSearchProjects(CATALOG, 'web', '    ');
  assert.equal(whitespaceOnlySearch.length, 1);

  const specialCharsSearch = filterAndSearchProjects(CATALOG, 'all', '[(*+?^$\\.|)]');
  assert.equal(specialCharsSearch.length, 0);

  // Greek accent-insensitive search for "χαρτη" (matches "χάρτη" in Heyroq)
  const greekMapSearch = filterAndSearchProjects(CATALOG, 'all', 'χαρτη');
  assert.ok(
    greekMapSearch.some((p) => p.id === 'heyroq'),
    'Greek search without accents should match Heyroq'
  );

  const combinedMatch = filterAndSearchProjects(CATALOG, 'web', 'marketplace');
  assert.equal(combinedMatch.length, 1);
  assert.equal(combinedMatch[0].id, 'alongby');
  assert.equal(filterAndSearchProjects(CATALOG, 'interactive', 'renewals').length, 0);

  // 4. Deterministic Related Projects (Never Recommends Draft Projects)
  for (const project of PUBLISHED_PROJECTS) {
    const related = getRelatedProjects(project, CATALOG, 3);
    assert.ok(related.length <= 2, 'At most the two other products can be related');
    assert.ok(related.every((r) => r.project.id !== project.id));
    assert.ok(related.every((r) => isProjectPublished(r.project)));
    assert.equal(new Set(related.map((r) => r.project.id)).size, related.length);
  }

  // 5. Next / Previous Navigation (Published Projects Only)
  const firstNav = getAdjacentProjects(PUBLISHED_PROJECTS[0].id, CATALOG);
  assert.equal(firstNav.currentIndex, 0);
  assert.equal(firstNav.total, 3);
  assert.equal(firstNav.previous.id, PUBLISHED_PROJECTS[2].id);
  assert.equal(firstNav.next.id, PUBLISHED_PROJECTS[1].id);
  for (const pub of PUBLISHED_PROJECTS) {
    const nav = getAdjacentProjects(pub.id, CATALOG);
    assert.equal(nav.total, 3);
    assert.notEqual(nav.previous.id, 'draft-fixture');
    assert.notEqual(nav.next.id, 'draft-fixture');
  }

  // 6. URL State Parsing, Draft Route Blocking & In-Page Anchor Immunity
  const parsedApps = parseExplorerRoute('/work', '?category=applications', '', CATALOG);
  assert.equal(parsedApps.view, 'work');
  assert.equal(parsedApps.category, 'applications');
  assert.equal(parsedApps.search, '');

  const parsedSearch = parseExplorerRoute('/work', '?search=heyroq', '', CATALOG);
  assert.equal(parsedSearch.category, 'all');
  assert.equal(parsedSearch.search, 'heyroq');

  assert.equal(
    parseExplorerRoute('/work', '?category=nonexistent', '', CATALOG).category,
    'all'
  );

  for (const id of ['yillee', 'heyroq', 'alongby']) {
    const parsedProject = parseExplorerRoute(`/project/${id}`, '', '', CATALOG);
    assert.equal(parsedProject.view, 'project');
    assert.equal(parsedProject.projectId, id);
  }

  // Removed and draft projects must resolve to `/work`
  for (const blocked of ['/project/draft-fixture', '/work/draft-fixture', '/project/playlab', '/work/agricare']) {
    const route = parseExplorerRoute(blocked, '', '', CATALOG);
    assert.equal(route.view, 'work', `${blocked} must fall back to Work`);
    assert.equal(route.projectId, undefined);
  }
  const draftHashRoute = parseExplorerRoute('/', '', '#/project/draft-fixture', CATALOG);
  assert.equal(draftHashRoute.view, 'work');
  assert.equal(draftHashRoute.projectId, undefined);

  const parsedHashRoute = parseExplorerRoute('/', '', '#/work?category=interactive', CATALOG);
  assert.equal(parsedHashRoute.view, 'work');
  assert.equal(parsedHashRoute.category, 'interactive');

  const parsedInPageAnchorOnWork = parseExplorerRoute(
    '/work',
    '?category=applications',
    '#site-footer',
    CATALOG
  );
  assert.equal(parsedInPageAnchorOnWork.view, 'work');
  assert.equal(parsedInPageAnchorOnWork.category, 'applications');

  assert.equal(
    parseExplorerRoute('/contact', '', '#contact-form-section', CATALOG).view,
    'contact'
  );

  assert.equal(
    buildExplorerUrl('work', { category: 'branding', search: '' }),
    '/work?category=branding'
  );
  assert.equal(
    buildExplorerUrl('work', { category: 'all', search: 'yillee' }),
    '/work?search=yillee'
  );
  assert.equal(buildExplorerUrl('work', { category: 'all', search: '' }), '/work');

  // 7. Editorial Grid Layout Span Balance (Desktop 12-col & Tablet 2-col)
  for (let total = 1; total <= 16; total++) {
    let colSum = 0;
    for (let idx = 0; idx < total; idx++) {
      const { spanClass } = getEditorialGridItemLayout(idx, total);
      const match = spanClass.match(/lg:col-span-(\d+)/);
      assert.ok(match, `Missing desktop span for idx=${idx}, total=${total}`);
      colSum += Number(match[1]);
    }
    assert.equal(
      colSum % 12,
      0,
      `Desktop 12-column grid must sum to a multiple of 12 for total=${total} (got ${colSum})`
    );
  }

  // 8. Artwork-Aware Cover & Gallery Fit Classes
  for (const pub of PUBLISHED_PROJECTS) {
    assert.ok(getProjectCoverFitClass(pub).includes('object-'));
  }

  // 9. Internal Portfolio Asset Integrity Audit
  const assetAudits = auditPortfolioAssets(CATALOG);
  assert.equal(assetAudits.length, 4);
  assert.equal(assetAudits.filter((a) => a.status === 'BROKEN').length, 0);
  assert.deepEqual(
    assetAudits.filter((a) => a.status === 'LIVE DEMO').map((a) => a.projectId),
    ['yillee', 'heyroq', 'alongby']
  );
  assert.deepEqual(
    assetAudits.filter((a) => a.status === 'PLACEHOLDER ONLY').map((a) => a.projectId),
    ['draft-fixture']
  );
  assert.ok(auditPortfolioAssets(PUBLISHED_PROJECTS).every((a) => a.isVisuallyVerified));

  // A live demo without a demo key, or a verified record without visuals, is BROKEN
  assert.equal(
    auditProjectAssets({ ...yillee, artKey: undefined }).status,
    'BROKEN',
    'Live demo records require an artKey'
  );
  assert.equal(
    auditProjectAssets({ ...yillee, mediaKind: undefined }).status,
    'BROKEN',
    'Verified records without images must be marked as live demos'
  );

  // 10. Live Demo Wiring, Zero Developer Messages in Public UI & Bilingual Completeness
  const publicDir = path.resolve(process.cwd(), 'public');
  const srcDir = path.resolve(process.cwd(), 'src');

  const demoSource = fs.readFileSync(
    path.join(srcDir, 'components/demos/ProductDemo.tsx'),
    'utf8'
  );
  for (const pub of PUBLISHED_PROJECTS) {
    assert.ok(
      demoSource.includes(`'${pub.artKey}'`),
      `ProductDemo must implement a demo for ${pub.artKey}`
    );
  }
  assert.ok(demoSource.includes('useReducedMotion'), 'Demos must respect reduced motion');
  assert.ok(demoSource.includes('IntersectionObserver'), 'Demos must pause off-screen');
  assert.ok(
    demoSource.includes('Example data') && demoSource.includes('Ενδεικτικά δεδομένα'),
    'Demos must be labelled as example data in both languages'
  );
  assert.ok(
    !fs.existsSync(path.join(publicDir, 'assets/projects')),
    'Removed portfolio assets must not remain in public/'
  );
  assert.ok(
    !fs.readFileSync(path.join(srcDir, 'views/HomeView.tsx'), 'utf8').includes('playlab'),
    'Home must not reference removed projects'
  );

  const forbiddenPublicStrings = [
    'Behance Archive Entry',
    'Καταχώριση Αρχείου Behance',
    'Visual Pending Upload',
    'Visual Pending Manual Upload',
    'Manual asset upload required',
    'Manual Asset Upload Required',
    'Εκκρεμεί χειροκίνητη μεταφόρτωση',
    'Verified Record Only',
    'Μόνο Επιβεβαιωμένα Στοιχεία',
    'pendingAssetBadge',
  ];

  const publicUiFiles = [
    path.join(srcDir, 'components/ProjectCard.tsx'),
    path.join(srcDir, 'components/ProjectQuickViewModal.tsx'),
    path.join(srcDir, 'components/ProjectMediaArt.tsx'),
    path.join(srcDir, 'components/demos/ProductDemo.tsx'),
    path.join(srcDir, 'components/ProductShowcase.tsx'),
    path.join(srcDir, 'views/ProjectDetailView.tsx'),
    path.join(srcDir, 'views/WorkView.tsx'),
    path.join(srcDir, 'views/HomeView.tsx'),
    path.join(srcDir, 'data/content.ts'),
  ];

  for (const uiFile of publicUiFiles) {
    const content = fs.readFileSync(uiFile, 'utf8');
    for (const forbidden of forbiddenPublicStrings) {
      assert.ok(
        !content.includes(forbidden),
        `Forbidden internal developer message "${forbidden}" found in ${path.basename(
          uiFile
        )}`
      );
    }
  }

  for (const project of CATALOG) {
    const audit = auditProjectAssets(project);
    if (audit.hasRealCover) {
      assert.ok(project.coverImage);
      assert.ok(
        fs.existsSync(path.join(publicDir, project.coverImage)),
        `Missing cover image on disk for ${project.id}: ${project.coverImage}`
      );
    } else if (audit.status === 'LIVE DEMO') {
      assert.equal(project.visibility, 'published');
      assert.equal(project.published, true);
    } else {
      assert.equal(project.importStatus, 'manual_asset_needed');
      assert.equal(project.visibility, 'draft');
      assert.equal(project.published, false);
      assert.equal(audit.status, 'PLACEHOLDER ONLY');
    }
    for (const galleryImg of project.galleryImages) {
      const galleryDiskPath = path.join(publicDir, galleryImg);
      assert.ok(
        fs.existsSync(galleryDiskPath),
        `Missing gallery image on disk for ${project.id}: ${galleryImg}`
      );
    }
    assert.ok(
      project.overview.trim().length > 0,
      `Missing EN overview for ${project.id}`
    );
    assert.ok(
      project.clientContext.trim().length > 0,
      `Missing EN clientContext for ${project.id}`
    );
    assert.ok(project.el, `Missing EL translation block for ${project.id}`);
    assert.ok(
      project.el.overview.trim().length > 0,
      `Missing EL overview for ${project.id}`
    );
    assert.ok(
      project.el.clientContext.trim().length > 0,
      `Missing EL clientContext for ${project.id}`
    );
  }

  const enWorkKeys = Object.keys(SITE_CONTENT.en.workPage) as Array<
    keyof typeof SITE_CONTENT.en.workPage
  >;
  for (const key of enWorkKeys) {
    assert.ok(
      SITE_CONTENT.en.workPage[key] !== undefined,
      `Missing EN translation for workPage.${String(key)}`
    );
    assert.ok(
      SITE_CONTENT.el.workPage[key] !== undefined,
      `Missing EL translation for workPage.${String(key)}`
    );
  }

  const enDetailKeys = Object.keys(SITE_CONTENT.en.projectDetail) as Array<
    keyof typeof SITE_CONTENT.en.projectDetail
  >;
  for (const key of enDetailKeys) {
    assert.ok(
      String(SITE_CONTENT.en.projectDetail[key]).trim().length > 0,
      `Missing EN translation for projectDetail.${String(key)}`
    );
    assert.ok(
      String(SITE_CONTENT.el.projectDetail[key]).trim().length > 0,
      `Missing EL translation for projectDetail.${String(key)}`
    );
  }

  // 11. Contact Email Configuration, Routing & Outdated Email Audit
  assert.equal(CONTACT_EMAILS.general, 'hello@rainbyte.studio');
  assert.equal(CONTACT_EMAILS.support, 'help@rainbyte.studio');
  assert.equal(STUDIO_EMAIL, 'hello@rainbyte.studio');
  assert.equal(SUPPORT_EMAIL, 'help@rainbyte.studio');

  assert.equal(
    getContactRecipientForService('web-design-dev'),
    'hello@rainbyte.studio'
  );
  assert.equal(
    getContactRecipientForService('branding-identity'),
    'hello@rainbyte.studio'
  );
  assert.equal(
    getContactRecipientForService('web-applications'),
    'hello@rainbyte.studio'
  );
  assert.equal(
    getContactRecipientForService('games-interactive'),
    'hello@rainbyte.studio'
  );
  assert.equal(
    getContactRecipientForService('digital-strategy-growth'),
    'hello@rainbyte.studio'
  );
  assert.equal(
    getContactRecipientForService('hosting-maintenance-support'),
    'help@rainbyte.studio'
  );

  const generalMailto = buildContactFormMailtoUrl({
    name: 'Elena',
    email: 'elena@example.com',
    service: 'web-design-dev',
    budget: '3k-7k',
    message: 'Looking for a custom bilingual corporate website.',
  });
  assert.equal(generalMailto.recipient, 'hello@rainbyte.studio');
  assert.ok(generalMailto.mailtoUrl.startsWith('mailto:hello@rainbyte.studio?'));

  const supportMailto = buildContactFormMailtoUrl({
    name: 'Nikos Client',
    email: 'client@example.com',
    service: 'hosting-maintenance-support',
    budget: 'flexible',
    message: 'Need technical support with DNS and SSL configuration.',
  });
  assert.equal(supportMailto.recipient, 'help@rainbyte.studio');
  assert.ok(supportMailto.mailtoUrl.startsWith('mailto:help@rainbyte.studio?'));

  const indexHtml = fs.readFileSync(
    path.resolve(process.cwd(), 'index.html'),
    'utf8'
  );
  assert.ok(
    indexHtml.includes('hello@rainbyte.studio'),
    'index.html must include hello@rainbyte.studio'
  );
  assert.ok(
    indexHtml.includes('help@rainbyte.studio'),
    'index.html must include help@rainbyte.studio'
  );
  assert.ok(
    !indexHtml.includes('n.kalogerogiannis@gmail.com'),
    'index.html must not contain outdated email address'
  );

  console.log(
    'All Portfolio Explorer, Draft Filtering, Asset QA & Contact Email tests passed (11 suites).'
  );
}

async function runInquiryAndFinderTests() {
  // 12. Interactive Service Finder Logic
  // 12a. Single-service matching
  const webRec = computeServiceRecommendations(
    {
      needs: ['new-website-ecommerce'],
      priorities: ['launch-new-idea'],
    },
    PROJECTS
  );
  assert.equal(webRec.primaryService.serviceId, 'web-design-dev');
  assert.ok(webRec.complementaryServices.length <= 2);
  assert.ok(
    !webRec.complementaryServices.some(
      (c) => c.serviceId === webRec.primaryService.serviceId
    ),
    'Complementary services must not duplicate primary service'
  );
  assert.ok(
    webRec.preselectedInquiryServices.includes('web-design-dev'),
    'Preselected inquiry services must include primary service'
  );

  const brandRec = computeServiceRecommendations(
    {
      needs: ['brand-visual-identity'],
      priorities: ['refresh-existing-brand'],
    },
    PROJECTS
  );
  assert.equal(brandRec.primaryService.serviceId, 'branding-identity');

  const appRec = computeServiceRecommendations(
    {
      needs: ['custom-app-product'],
      priorities: ['build-something-custom'],
    },
    PROJECTS
  );
  assert.equal(appRec.primaryService.serviceId, 'web-applications');

  const gameRec = computeServiceRecommendations(
    {
      needs: ['game-interactive'],
      priorities: ['create-engaging-interactions'],
    },
    PROJECTS
  );
  assert.equal(gameRec.primaryService.serviceId, 'games-interactive');
  assert.ok(
    gameRec.recommendedProjects.some((p) => p.id === 'heyroq'),
    'Interactive recommendation should include Heyroq'
  );
  assert.ok(
    appRec.recommendedProjects.length > 0 &&
      appRec.recommendedProjects.every((p) => isProjectPublished(p)),
    'App recommendation should surface published products'
  );
  assert.equal(appRec.recommendedProjects[0].id, 'yillee');

  // 12b. Multi-service matching
  const multiRec = computeServiceRecommendations(
    {
      needs: ['new-website-ecommerce', 'brand-visual-identity'],
      priorities: ['launch-new-idea', 'refresh-existing-brand'],
    },
    PROJECTS
  );
  const allRecommendedIds = [
    multiRec.primaryService.serviceId,
    ...multiRec.complementaryServices.map((c) => c.serviceId),
  ];
  assert.ok(allRecommendedIds.includes('web-design-dev'));
  assert.ok(allRecommendedIds.includes('branding-identity'));

  // 12c. Uncertain visitor intent ("not-sure-yet")
  const uncertainRec = computeServiceRecommendations(
    {
      needs: ['not-sure-yet'],
      priorities: ['improve-usability'],
    },
    PROJECTS
  );
  assert.ok(uncertainRec.primaryService.serviceId.length > 0);
  assert.ok(uncertainRec.explanation.en.length > 20);
  assert.ok(uncertainRec.explanation.el.length > 20);

  // 12d. Exclusion of draft projects from Service Finder recommendations
  const allPossibleServiceCombos = getRelevantProjectsForServices(
    [
      'web-design-dev',
      'branding-identity',
      'web-applications',
      'games-interactive',
      'digital-strategy-growth',
      'hosting-maintenance-support',
    ],
    [...PROJECTS, { ...PROJECTS[0], id: 'draft-fixture', visibility: 'draft', published: false }],
    16
  );
  assert.ok(
    !allPossibleServiceCombos.some((p) => p.id === 'draft-fixture'),
    'Service Finder must never recommend draft projects'
  );

  // 12e. Dynamic priority suggestions
  const suggestedForGame = getSuggestedPrioritiesForNeeds(['game-interactive']);
  assert.ok(suggestedForGame.includes('create-engaging-interactions'));

  // 13. Smart Project Inquiry Validation & Portfolio Handoff
  assert.equal(validateStep1Services([]).valid, false);
  assert.equal(validateStep1Services(['web-design-dev']).valid, true);

  assert.equal(
    validateStep2Details({
      projectDescription: 'Too short',
      referenceUrl: '',
      desiredOutcomes: '',
    }).valid,
    false
  );
  assert.equal(
    validateStep2Details({
      projectDescription:
        'We need a modern bilingual corporate website and custom booking flow.',
      referenceUrl: 'not-a-valid-url://bad',
      desiredOutcomes: '',
    }).valid,
    false
  );
  assert.equal(
    validateStep2Details({
      projectDescription:
        'We need a modern bilingual corporate website and custom booking flow.',
      referenceUrl: 'https://example.com',
      desiredOutcomes: 'Higher engagement and faster checkout',
    }).valid,
    true
  );

  // Step 3: Budget and Timeline are both optional
  assert.equal(validateStep3BudgetTimeline({}).valid, true);
  assert.equal(
    validateStep3BudgetTimeline({
      budgetRange: '3k-5k',
      timeline: '1-3-months',
    }).valid,
    true
  );

  // Step 4: Contact & Explicit Privacy Consent
  assert.equal(
    validateStep4Contact({
      contactName: 'Maria Papadopoulou',
      contactEmail: 'maria@example.com',
      company: 'Example SA',
      phone: '+30 210 1234567',
      privacyConsentAccepted: false,
    }).valid,
    false,
    'Must reject when explicit privacy consent is not checked'
  );
  assert.equal(
    validateStep4Contact({
      contactName: 'Maria Papadopoulou',
      contactEmail: 'maria@example.com',
      company: 'Example SA',
      phone: '+30 210 1234567',
      privacyConsentAccepted: true,
    }).valid,
    true
  );

  // Portfolio project service preselection ("Start a Similar Project")
  const yilleeProj = PUBLISHED_PROJECTS.find((p) => p.id === 'yillee')!;
  assert.ok(getServicesForProject(yilleeProj).includes('web-applications'));

  const alongbyProj = PUBLISHED_PROJECTS.find((p) => p.id === 'alongby')!;
  assert.ok(getServicesForProject(alongbyProj).includes('web-design-dev'));

  const heyroqProj = PUBLISHED_PROJECTS.find((p) => p.id === 'heyroq')!;
  assert.ok(getServicesForProject(heyroqProj).includes('games-interactive'));

  // A published product is accepted as referenceProjectId
  const payloadWithProductRef = validateFullInquiryPayload(
    {
      idempotencyKey: 'test-key-product-ref-001',
      source: 'portfolio-project',
      selectedServices: ['web-applications'],
      referenceProjectId: 'yillee',
      projectDescription: 'We would like a custom CRM similar to Yillee for our agency.',
      contactName: 'Eleni Test',
      contactEmail: 'eleni@example.com',
      privacyConsentAccepted: true,
    },
    PUBLISHED_PROJECTS
  );
  assert.equal(payloadWithProductRef.sanitized?.referenceProjectId, 'yillee');

  // Reference project validation strips draft project IDs
  const payloadWithDraftRef = validateFullInquiryPayload(
    {
      idempotencyKey: 'test-key-draft-ref-001',
      source: 'portfolio-project',
      selectedServices: ['web-design-dev'],
      referenceProjectId: 'nafsi-shipyard',
      projectDescription:
        'Interested in building a maritime website similar to your shipyard work.',
      contactName: 'Captain Nikos',
      contactEmail: 'nikos@maritime.gr',
      privacyConsentAccepted: true,
    },
    PUBLISHED_PROJECTS
  );
  assert.equal(payloadWithDraftRef.valid, true);
  assert.equal(
    payloadWithDraftRef.sanitized?.referenceProjectId,
    undefined,
    'Draft project IDs must never be accepted as referenceProjectId'
  );

  // 14. Server Submission Security, Idempotency, Rate Limiting & Truthful Delivery
  resetInquiryServerStoresForTesting();
  assert.equal(INQUIRY_RECIPIENT_EMAIL, 'hello@rainbyte.studio');

  // 14a. Honeypot rejection
  const honeypotRes = await processServerInquirySubmission(
    {
      idempotencyKey: 'hp-key-001',
      selectedServices: ['web-design-dev'],
      projectDescription: 'Valid length description for testing honeypot.',
      contactName: 'Bot User',
      contactEmail: 'bot@example.com',
      privacyConsentAccepted: true,
      websiteHoneypot: 'http://spam.example.com',
    },
    '10.0.0.1'
  );
  assert.equal(honeypotRes.httpStatus, 400);
  assert.equal(honeypotRes.body.ok, false);

  // 14b. Truthful unconfigured status when no backend webhook/CRM is configured
  const validPayload = {
    idempotencyKey: 'idemp-key-unique-1001',
    source: 'service-finder',
    selectedServices: ['web-design-dev', 'branding-identity'],
    serviceFinderAnswers: {
      needs: ['new-website-ecommerce'],
      priorities: ['launch-new-idea'],
    },
    referenceProjectId: 'yillee',
    projectDescription:
      'We are launching a new technology studio brand and need a custom web experience.',
    budgetRange: '5k-10k',
    timeline: '1-3-months',
    contactName: 'Alexandros Georgiou',
    contactEmail: 'alex@georgiou.gr',
    company: 'Georgiou Tech',
    phone: '+30 697 0000000',
    consentVersion: CONSENT_VERSION,
    privacyConsentAccepted: true,
    marketingConsentAccepted: false,
  };

  const unconfiguredRes = await processServerInquirySubmission(
    validPayload,
    '10.0.0.2',
    undefined
  );
  assert.equal(unconfiguredRes.httpStatus, 200);
  assert.equal(unconfiguredRes.body.ok, true);
  assert.equal(
    unconfiguredRes.body.delivered,
    false,
    'Must not claim delivered=true when no delivery adapter is configured'
  );
  assert.equal(unconfiguredRes.body.deliveryStatus, 'unconfigured');
  assert.equal(unconfiguredRes.body.recipientEmail, 'hello@rainbyte.studio');
  assert.ok(
    unconfiguredRes.body.fallbackMailtoUrl?.startsWith(
      'mailto:hello@rainbyte.studio?'
    )
  );

  // 14c. Idempotency key deduplication
  const duplicateRes = await processServerInquirySubmission(
    validPayload,
    '10.0.0.2',
    undefined
  );
  assert.equal(duplicateRes.httpStatus, 200);
  assert.equal(duplicateRes.body.inquiryId, unconfiguredRes.body.inquiryId);

  // 14d. Verified delivery when server-side YilleeLeadAdapter succeeds
  const deliveredRes = await processServerInquirySubmission(
    {
      ...validPayload,
      idempotencyKey: 'idemp-key-delivered-2002',
    },
    '10.0.0.3',
    {
      async accept(record) {
        assert.equal(record.contactEmail, 'alex@georgiou.gr');
        assert.equal(record.referenceProjectId, 'yillee');
        return { state: 'delivered', inquiryId: record.inquiryId, createdAt: record.createdAt };
      },
    }
  );
  assert.equal(deliveredRes.httpStatus, 200);
  assert.equal(deliveredRes.body.delivered, true);
  assert.equal(deliveredRes.body.deliveryStatus, 'delivered');
  assert.equal(
    deliveredRes.body.message,
    'Thanks for reaching out. Your project inquiry has been received.'
  );

  // 14d-2. Email fallback whenever receipt is not confirmed (2026-12-04)
  const failedRes = await processServerInquirySubmission(
    { ...validPayload, idempotencyKey: 'idemp-key-failed-3003' },
    '10.0.0.4',
    { async accept(record) { return { state: 'failed', inquiryId: record.inquiryId, createdAt: record.createdAt }; } }
  );
  assert.equal(failedRes.httpStatus, 502);
  assert.equal(failedRes.body.ok, false);
  assert.equal(failedRes.body.delivered, false);
  assert.equal(failedRes.body.deliveryStatus, 'failed');
  assert.ok(failedRes.body.inquiryId.startsWith('RB-'));
  assert.ok(failedRes.body.fallbackMailtoUrl?.startsWith('mailto:hello@rainbyte.studio?'), '502 must offer the email fallback');
  assert.ok(
    decodeURIComponent(failedRes.body.fallbackMailtoUrl!).includes(failedRes.body.inquiryId),
    'Email fallback must carry the inquiry reference'
  );

  const unconfirmedRes = await processServerInquirySubmission(
    { ...validPayload, idempotencyKey: 'idemp-key-unconfirmed-3004' },
    '10.0.0.5',
    { async accept() { throw new Error('datastore unavailable'); } }
  );
  assert.equal(unconfirmedRes.httpStatus, 503);
  assert.equal(unconfirmedRes.body.delivered, false);
  assert.ok(unconfirmedRes.body.fallbackMailtoUrl?.startsWith('mailto:hello@rainbyte.studio?'), '503 must offer the email fallback');

  const queuedRes = await processServerInquirySubmission(
    { ...validPayload, idempotencyKey: 'idemp-key-queued-3005' },
    '10.0.0.6',
    { async accept(record) { return { state: 'queued', inquiryId: record.inquiryId, createdAt: record.createdAt }; } }
  );
  assert.equal(queuedRes.httpStatus, 202);
  assert.equal(queuedRes.body.fallbackMailtoUrl, undefined, 'Queued inquiries are retried automatically; no email prompt');
  assert.equal(deliveredRes.body.fallbackMailtoUrl, undefined, 'Delivered inquiries need no email fallback');

  const conflictRes = await processServerInquirySubmission(
    { ...validPayload, idempotencyKey: 'idemp-key-conflict-3006' },
    '10.0.0.7',
    { async accept() { return 'conflict'; } }
  );
  assert.equal(conflictRes.httpStatus, 409);
  assert.equal(conflictRes.body.fallbackMailtoUrl, undefined);

  const wizardSource = fs.readFileSync(path.join(process.cwd(), 'src/components/ProjectInquiryWizard.tsx'), 'utf8');
  assert.ok(wizardSource.includes("response.deliveryStatus === 'failed'") && wizardSource.includes('isDeliveryFailed'),
    'Wizard must show the confirmation screen with email fallback for failed delivery');
  assert.ok(wizardSource.includes('failureMailtoUrl'), 'Wizard must offer email next to submission errors');
  for (const phrase of ['Please also send your inquiry by email', 'Στείλτε το αίτημά σας και με email']) {
    assert.ok(wizardSource.includes(phrase), `Missing bilingual failed-delivery copy: ${phrase}`);
  }

  // 14e. Rate limiting enforcement (max 8 submissions per IP in 10-minute window)
  const rateLimitIp = '10.0.0.99';
  for (let i = 0; i < 8; i++) {
    const r = await processServerInquirySubmission(
      {
        ...validPayload,
        idempotencyKey: `rl-key-${i}-${Date.now()}`,
      },
      rateLimitIp,
      undefined
    );
    assert.equal(r.httpStatus, 200);
  }
  const ninthAttempt = await processServerInquirySubmission(
    {
      ...validPayload,
      idempotencyKey: `rl-key-9-${Date.now()}`,
    },
    rateLimitIp,
    undefined
  );
  assert.equal(ninthAttempt.httpStatus, 429);
  assert.equal(ninthAttempt.body.ok, false);

  // 15. Production Express API Hardening, SSRF Prevention & Non-HTML Guarantee
  assert.equal(
    isValidWebhookDestinationUrl('https://crm.yillee.com/api/v1/inquiries'),
    true
  );
  assert.equal(
    isValidWebhookDestinationUrl('http://localhost:4000/webhook'),
    true
  );
  assert.equal(
    isValidWebhookDestinationUrl('http://169.254.169.254/latest/meta-data'),
    false,
    'Must block cloud metadata SSRF URLs'
  );
  assert.equal(
    isValidWebhookDestinationUrl('https://metadata.google.internal/computeMetadata/v1/'),
    false,
    'Must block GCP internal metadata SSRF URLs'
  );
  assert.equal(
    isValidWebhookDestinationUrl('http://insecure.example.com/webhook'),
    false,
    'Must reject non-HTTPS external webhook URLs'
  );

  // Spin up an ephemeral Express instance in production mode to verify HTTP routing & headers
  const app = await createAppServer({ isProduction: true, mountViteInDev: false });
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 15a. GET /api/inquiries/status returns 200 JSON + no-store + nosniff
    const statusResp = await fetch(`${baseUrl}/api/inquiries/status`);
    assert.equal(statusResp.status, 200);
    assert.ok(
      (statusResp.headers.get('content-type') || '').includes('application/json')
    );
    assert.ok(
      (statusResp.headers.get('cache-control') || '').includes('no-store')
    );
    assert.equal(statusResp.headers.get('x-content-type-options'), 'nosniff');
    const statusJson = (await statusResp.json()) as {
      ok: boolean;
      recipientEmail: string;
      automatedDeliveryConfigured: boolean;
    };
    assert.equal(statusJson.ok, true);
    assert.equal(statusJson.recipientEmail, 'hello@rainbyte.studio');

    // 15b. Wrong HTTP method on /api/inquiries returns 405 JSON (never SPA HTML)
    const methodResp = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'GET',
    });
    assert.equal(methodResp.status, 405);
    assert.equal(methodResp.headers.get('allow'), 'POST');
    assert.ok(
      (methodResp.headers.get('content-type') || '').includes('application/json')
    );

    // 15c. Unknown /api/* route returns 404 JSON (never SPA index.html fallback)
    const notFoundResp = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(notFoundResp.status, 404);
    assert.ok(
      (notFoundResp.headers.get('content-type') || '').includes(
        'application/json'
      ),
      'Unmatched /api/* route must return application/json, never text/html'
    );
    const notFoundText = await notFoundResp.text();
    assert.ok(!notFoundText.toLowerCase().includes('<!doctype html>'));

    // 15d. Malformed JSON body returns 400 JSON (never Express HTML error page)
    const badJsonResp = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"brokenJson": ',
    });
    assert.equal(badJsonResp.status, 400);
    assert.ok(
      (badJsonResp.headers.get('content-type') || '').includes(
        'application/json'
      )
    );
    const badJsonBody = (await badJsonResp.json()) as {
      ok: boolean;
      deliveryStatus: string;
    };
    assert.equal(badJsonBody.ok, false);
    assert.equal(badJsonBody.deliveryStatus, 'validation_error');
  } finally {
    server.close();
  }

  console.log(
    'All Service Finder, Smart Project Inquiry, Portfolio Handoff & Production API Hardening tests passed (15 suites, 100% assertions verified).'
  );
}


async function runSeoAndProductFeatureTests() {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  // S1. Route metadata
  const home = getRouteMeta('/');
  assert.equal(home.canonical, 'https://rainbyte.studio');
  assert.equal(home.image, 'https://rainbyte.studio/og/rainbyte-studio.png');
  for (const project of PUBLISHED_PROJECTS) {
    const meta = getRouteMeta(`/project/${project.slug}`);
    assert.equal(meta.canonical, `https://rainbyte.studio/project/${project.slug}`);
    assert.ok(meta.title.startsWith(project.title));
    assert.equal(meta.image, `https://rainbyte.studio/og/${project.artKey}.png`);
    assert.ok(meta.description.length <= 160, `${project.id} description must fit 160 chars`);
    assert.ok(meta.jsonLd?.some((b) => b['@type'] === 'WebApplication'));
    const el = getRouteMeta(`/project/${project.slug}`, 'el');
    assert.ok(el.title.includes(project.el!.subtitle), 'Greek project title must use Greek subtitle');
    assert.ok(fs.existsSync(path.join(root, 'public/og', `${project.artKey}.png`)));
  }
  assert.ok(fs.existsSync(path.join(root, 'public/og/rainbyte-studio.png')));
  assert.equal(getRouteMeta('/project/unknown').canonical, 'https://rainbyte.studio/work');
  assert.equal(getRouteMeta('/project/%E0%A4%A').canonical, 'https://rainbyte.studio/work');
  assert.equal(getRouteMeta('/services/').canonical, 'https://rainbyte.studio/services');

  // S2. Legacy redirects
  assert.equal(getLegacyRedirect('/project/playlab'), '/work');
  assert.equal(getLegacyRedirect('/work/AGRICARE'), '/work');
  assert.equal(getLegacyRedirect('/project/yillee'), null);
  assert.equal(getLegacyRedirect('/project/%E0%A4%A'), null);
  for (const pub of PUBLISHED_PROJECTS) {
    assert.ok(!RETIRED_PROJECT_SLUGS.includes(pub.slug), `${pub.slug} must not be retired`);
  }

  // S3. HTML head injection is complete and escaped
  const template = read('index.html');
  const injected = renderHeadForRoute(template, getRouteMeta('/project/heyroq'));
  assert.ok(injected.includes('<link rel="canonical" href="https://rainbyte.studio/project/heyroq"'));
  assert.ok(injected.includes('property="og:image" content="https://rainbyte.studio/og/heyroq.png"'));
  assert.equal((injected.match(/property="og:image"/g) || []).length, 1);
  assert.equal((injected.match(/<title>/g) || []).length, 1);
  assert.ok(injected.includes('data-route-jsonld'));
  const hostile = renderHeadForRoute(template, {
    ...getRouteMeta('/'),
    title: '"><script>alert(1)</script>',
    jsonLd: [{ name: '</script><script>alert(1)</script>' }],
  });
  assert.ok(!hostile.includes('<script>alert(1)</script>'), 'Injected values must be escaped');
  const twice = renderHeadForRoute(injected, getRouteMeta('/work'));
  assert.equal((twice.match(/property="og:image"/g) || []).length, 1, 'Re-rendering must not duplicate tags');

  // S4. robots.txt and sitemap.xml
  const robots = read('public/robots.txt');
  assert.ok(robots.includes('Sitemap: https://rainbyte.studio/sitemap.xml'));
  assert.ok(robots.includes('Disallow: /api/'));
  const sitemap = read('public/sitemap.xml');
  const lastmod = sitemap.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || '';
  assert.equal(
    sitemap,
    buildSitemapXml(lastmod),
    'public/sitemap.xml is out of date: run `npm run seo:sitemap`'
  );
  for (const p of getSitemapPaths()) assert.ok(sitemap.includes(`https://rainbyte.studio${p === '/' ? '/' : p}<`));

  // S5. Server redirects retired URLs (no build needed)
  const app = await createAppServer({ isProduction: true, mountViteInDev: false });
  const server = app.listen(0);
  try {
    const { port } = server.address() as { port: number };
    const res = await fetch(`http://127.0.0.1:${port}/project/playlab`, { redirect: 'manual' });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), '/work');
    const elRes = await fetch(`http://127.0.0.1:${port}/el/project/playlab`, { redirect: 'manual' });
    assert.equal(elRes.status, 301);
    assert.equal(elRes.headers.get('location'), '/el/work');
    const post = await fetch(`http://127.0.0.1:${port}/api/inquiries/status`);
    assert.equal(post.status, 200, 'API must stay unaffected by redirects');
  } finally {
    server.close();
  }

  // S6. Product features
  // Owner confirmed 2026-12-03: all three products are in beta.
  for (const pub of PUBLISHED_PROJECTS) {
    assert.equal(pub.status, 'beta', `${pub.id} must be marked beta`);
    assert.equal(pub.projectUrl, `https://${pub.id}.com`, `${pub.id} public URL`);
    const app = getRouteMeta(`/project/${pub.slug}`).jsonLd?.find((b) => b['@type'] === 'WebApplication');
    assert.equal(app?.url, pub.projectUrl, `${pub.id} JSON-LD must link the product`);
  }
  for (const lang of ['en', 'el'] as const) {
    const copy = PRODUCT_COPY[lang];
    for (const key of ['live', 'beta', 'in-development'] as const) assert.ok(copy.status[key]);
    assert.ok(copy.joinBeta && copy.opensProductSite && copy.viewScreenshots);
    // Private beta: the CTA and note must say access goes through a waitlist.
    assert.ok(copy.betaNote, `${lang} beta note`);
    assert.ok(/waitlist|λίστα αναμονής/i.test(copy.joinBeta + copy.betaNote), `${lang} beta copy must mention the waitlist`);
  }
  const playback = read('src/components/demos/demoPlayback.tsx');
  assert.ok(playback.includes('aria-pressed') && playback.includes('Παύση'), 'Pause control must be accessible and bilingual');
  assert.ok(read('src/components/ProductShowcase.tsx').includes('DemoPlaybackButton'));
  assert.ok(read('src/components/demos/ProductDemo.tsx').includes('!paused'), 'Demos must stop when paused');
  // Beta sign-ups go to each product's own sign-up, never to the studio CRM.
  const detailSource = read('src/views/ProjectDetailView.tsx');
  assert.ok(detailSource.includes('project.betaSignupUrl'), 'Join the beta must link to betaSignupUrl');
  assert.ok(detailSource.includes('productCopy.betaNote'), 'Beta products must explain the private beta waitlist');
  assert.ok(!detailSource.includes('betaPrefill'), 'Join the beta must not open the inquiry wizard');
  assert.ok(!read('src/types/inquiry.ts').includes('prefillDescription'));
  // Owner confirmed 2026-12-03: every product's own site takes beta sign-ups.
  const expectedBetaUrls: Record<string, string> = {
    yillee: 'https://app.yillee.com',
    heyroq: 'https://heyroq.com',
    alongby: 'https://alongby.com',
  };
  for (const pub of PUBLISHED_PROJECTS) {
    assert.equal(pub.betaSignupUrl, expectedBetaUrls[pub.id], `${pub.id} betaSignupUrl`);
  }

  // S7. Regressions reproduced 2026-12-03
  for (const [pathname, hash] of [
    ['/project/%E0%A4%A', ''],
    ['/work/%E0%A4%A', ''],
    ['/', '#/project/%E0%A4%A'],
  ]) {
    const parsed = parseExplorerRoute(pathname, '', hash, PROJECTS);
    assert.equal(parsed.view, 'work', `Malformed route ${pathname}${hash} must fall back to Work`);
    assert.equal(parsed.projectId, undefined);
  }
  const languageSource = read('src/context/LanguageContext.tsx');
  const getItemIdx = languageSource.indexOf('localStorage.getItem');
  const tryIdx = languageSource.lastIndexOf('try {', getItemIdx);
  assert.ok(
    getItemIdx > 0 && tryIdx > 0 && getItemIdx - tryIdx < 200,
    'LanguageContext must read localStorage inside try/catch (blocked storage must not blank the page)'
  );

  // S8. Work products menu and "used by our own studio" (2026-12-04)
  for (const lang of ['en', 'el'] as const) {
    const items = getWorkMenuItems(PROJECTS, lang);
    assert.deepEqual(
      items.map((i) => i.id),
      PUBLISHED_PROJECTS.map((p) => p.id),
      `${lang} Work menu must list exactly the published projects, in catalog order`
    );
    for (const item of items) assert.ok(item.subtitle.trim(), `${lang} ${item.id} menu subtitle`);
    const nav = SITE_CONTENT[lang].nav;
    assert.ok(nav.workMenuToggle.trim() && nav.allWork.trim(), `${lang} Work menu copy`);
    const own = SITE_CONTENT[lang].studio.approach.ownProduct;
    assert.ok(own.text.includes('Yillee') && own.linkLabel.includes('Yillee'), `${lang} Studio own-product line`);
    assert.ok(PRODUCT_COPY[lang].studioUseHeading.trim(), `${lang} studio-use heading`);
  }
  const unpublishedProbe = { ...PROJECTS[0], id: 'draft-probe', published: false, visibility: 'draft' } as Project;
  assert.ok(
    !getWorkMenuItems([...PROJECTS, unpublishedProbe], 'en').some((i) => i.id === 'draft-probe'),
    'Unpublished projects must never appear in the Work menu'
  );
  const yillee = PROJECTS.find((p) => p.id === 'yillee')!;
  assert.ok(yillee.studioUse && yillee.el?.studioUse, 'Yillee studio-use copy must exist in EN and EL');
  for (const p of PROJECTS.filter((x) => x.id !== 'yillee')) {
    assert.equal(p.studioUse, undefined, `${p.id} has no owner-confirmed studio use`);
  }
  const workMenuSource = read('src/components/glass/GlassWorkMenu.tsx');
  assert.ok(workMenuSource.includes('aria-expanded') && workMenuSource.includes('aria-controls'));
  assert.ok(!workMenuSource.includes('role="menu"'), 'Work menu is a disclosure of links, not role=menu');
  assert.ok(workMenuSource.includes("go('work')"), 'Work label must still navigate to /work');
  assert.ok(read('src/components/glass/GlassNavbar.tsx').includes('<GlassWorkMenu'));
  assert.ok(read('src/components/glass/GlassMobileMenu.tsx').includes('getWorkMenuItems'));
  assert.ok(read('src/views/StudioView.tsx').includes("onNavigate('project', 'yillee')"));
  for (const file of ['GlassNavbar.tsx', 'GlassMobileMenu.tsx', 'GlassWorkMenu.tsx']) {
    assert.ok(!/app\.yillee\.com|yillee\.com/.test(read(`src/components/glass/${file}`)), `${file}: no external Yillee/login link in navigation`);
  }
  assert.ok(read('src/views/ProjectDetailView.tsx').includes('caseStudy.studioUse'));

  // S9. Contact clock: no hardcoded fallback; EET/EEST boundaries (2026-12-04)
  const athensCases: [string, 2 | 3, string][] = [
    ['2026-12-04T19:18:05Z', 2, '21:18:05'],
    ['2026-03-29T00:59:59Z', 2, '02:59:59'],
    ['2026-03-29T01:00:00Z', 3, '04:00:00'],
    ['2026-07-15T12:00:00Z', 3, '15:00:00'],
    ['2026-10-25T00:59:59Z', 3, '03:59:59'],
    ['2026-10-25T01:00:00Z', 2, '03:00:00'],
    ['2027-03-28T01:00:00Z', 3, '04:00:00'],
  ];
  for (const [iso, offset, expected] of athensCases) {
    const d = new Date(iso);
    assert.equal(getAthensUtcOffsetHours(d), offset, `Athens offset at ${iso}`);
    assert.equal(formatAthensTimeManually(d), expected, `Manual Athens time at ${iso}`);
    assert.equal(formatAthensTime(d), expected, `Intl Athens time at ${iso}`);
  }
  assert.ok(!read('src/views/ContactView.tsx').includes('14:45'), 'Contact clock must not hardcode a time');
  assert.ok(!read('src/data/content.ts').includes('EET / UTC+2'), 'Timezone copy must mention summer time');

  // S10. Footer products column (2026-12-04)
  for (const lang of ['en', 'el'] as const) {
    assert.ok(SITE_CONTENT[lang].footer.productsTitle.trim(), `${lang} footer products title`);
  }
  const footerSource = read('src/components/Footer.tsx');
  assert.ok(footerSource.includes('PUBLISHED_PROJECTS.filter((p) => p.projectUrl)'), 'Footer lists only published products with a site');
  assert.ok(footerSource.includes('target="_blank"') && footerSource.includes('noopener noreferrer'));
  assert.ok(footerSource.includes('productCopy.opensProductSite'), 'External product links need the new-tab note');
  assert.ok(!/app\.yillee\.com/.test(footerSource), 'Footer links the public product sites, not the app login');
  for (const pub of PUBLISHED_PROJECTS) {
    assert.ok(pub.projectUrl?.startsWith('https://'), `${pub.id} needs an https public site for the footer`);
  }

  // S11. Greek locale URLs (/el) with hreflang (2026-12-04)
  assert.deepEqual(splitLocalePath('/el'), { language: 'el', path: '/', explicit: true });
  assert.deepEqual(splitLocalePath('/el/'), { language: 'el', path: '/', explicit: true });
  assert.deepEqual(splitLocalePath('/el/work'), { language: 'el', path: '/work', explicit: true });
  assert.equal(splitLocalePath('/elephant').explicit, false, '/elephant is not a Greek URL');
  assert.equal(splitLocalePath('/work').language, 'en');
  assert.equal(localizePath('/', 'el'), '/el');
  assert.equal(localizePath('/work?category=web', 'el'), '/el/work?category=web');
  assert.equal(localizePath('/el/work', 'en'), '/work');
  assert.equal(localizePath('/el/work', 'el'), '/el/work', 'localizePath must not double the prefix');

  const elRoute = parseExplorerRoute('/el/project/yillee', '', '', PROJECTS);
  assert.equal(elRoute.view, 'project');
  assert.equal(elRoute.projectId, 'yillee');
  assert.equal(parseExplorerRoute('/el', '', '', PROJECTS).view, 'home');
  assert.equal(parseExplorerRoute('/el/work', '?category=web', '', PROJECTS).view, 'work');
  assert.equal(parseExplorerRoute('/el/services', '', '', PROJECTS).view, 'services');

  const elHome = getRouteMeta('/el');
  assert.equal(elHome.language, 'el');
  assert.equal(elHome.canonical, 'https://rainbyte.studio/el');
  assert.equal(elHome.title, SITE_CONTENT.el.seo.home.title);
  assert.deepEqual(elHome.alternates, { en: 'https://rainbyte.studio', el: 'https://rainbyte.studio/el' });
  assert.equal(getRouteMeta('/').language, 'en', 'Unprefixed URLs are English on the server');
  assert.equal(getRouteMeta('/services').alternates.el, 'https://rainbyte.studio/el/services');
  for (const project of PUBLISHED_PROJECTS) {
    const meta = getRouteMeta(`/el/project/${project.slug}`);
    assert.equal(meta.canonical, `https://rainbyte.studio/el/project/${project.slug}`);
    assert.ok(meta.title.includes(project.el!.subtitle));
    const crumbs = meta.jsonLd?.find((b) => b['@type'] === 'BreadcrumbList') as { itemListElement: { item: string }[] };
    assert.equal(crumbs.itemListElement[1].item, 'https://rainbyte.studio/el/work');
  }
  assert.equal(getRouteMeta('/el/project/unknown').canonical, 'https://rainbyte.studio/el/work');
  assert.equal(getLegacyRedirect('/el/project/playlab'), '/el/work');
  assert.equal(getLegacyRedirect('/el/project/yillee'), null);

  const elHtml = renderHeadForRoute(template, getRouteMeta('/el/project/yillee'));
  assert.ok(elHtml.includes('<html lang="el"'), 'Greek pages must declare lang="el"');
  assert.ok(elHtml.includes('<link rel="alternate" hreflang="en" href="https://rainbyte.studio/project/yillee" />'));
  assert.ok(elHtml.includes('<link rel="alternate" hreflang="el" href="https://rainbyte.studio/el/project/yillee" />'));
  assert.ok(elHtml.includes('<link rel="alternate" hreflang="x-default" href="https://rainbyte.studio/project/yillee" />'));
  assert.ok(elHtml.includes('<meta property="og:locale" content="el_GR" />'));
  const enAgain = renderHeadForRoute(elHtml, getRouteMeta('/work'));
  assert.ok(enAgain.includes('<html lang="en"'));
  assert.equal((enAgain.match(/hreflang="el"/g) || []).length, 1, 'Re-rendering must not duplicate hreflang links');
  assert.equal((enAgain.match(/property="og:locale"/g) || []).length, 1);

  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  assert.ok(sitemap.includes('<loc>https://rainbyte.studio/el/work</loc>'));
  assert.ok(sitemap.includes('hreflang="x-default" href="https://rainbyte.studio/work"'));
  assert.equal(getSitemapPaths().length, 2 * (6 + PUBLISHED_PROJECTS.length));

  const appSource = read('src/App.tsx');
  assert.ok(appSource.includes('localizePath(nextUrl, urlLanguage)'), 'History URLs must carry the language prefix');
  assert.ok(read('src/context/LanguageContext.tsx').includes('splitLocalePath(window.location.pathname).explicit'),
    'A /el URL must open in Greek');

  // S12. Google Analytics only after consent (2026-12-04)
  for (const lang of ['en', 'el'] as const) {
    const c = CONSENT_COPY[lang];
    assert.ok(c.title && c.body && c.accept && c.decline && c.regionLabel && c.footerLink, `${lang} consent copy`);
  }
  assert.equal(GA_MEASUREMENT_ID, 'G-610C87RGLH', 'Use the standalone rainbyte.studio stream');
  assert.ok(!read('src/analytics/analytics.ts').includes("= 'G-5P3GYFCR4X'"), 'Never load the shared Google tag');
  assert.ok(isAnalyticsHost('rainbyte.studio') && isAnalyticsHost('www.rainbyte.studio'));
  assert.ok(!isAnalyticsHost('localhost') && !isAnalyticsHost('rainbyte-studio.run.app'), 'No analytics outside production');
  assert.ok(!read('index.html').includes('googletagmanager'), 'index.html must not load Google tags before consent');

  const g = globalThis as Record<string, unknown>;
  const gaScripts: string[] = [];
  const storage = new Map<string, string>();
  g.window = {
    location: { hostname: 'localhost', href: 'http://localhost/', pathname: '/', search: '' },
    localStorage: { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v) },
  };
  g.document = { head: { appendChild: (el: { src: string }) => gaScripts.push(el.src) }, createElement: () => ({}), cookie: '', title: 't', readyState: 'loading' };
  const loadListeners: Array<() => void> = [];
  const idleTasks: Array<() => void> = [];
  Object.assign(g.window as object, {
    addEventListener: (type: string, cb: () => void) => { if (type === 'load') loadListeners.push(cb); },
    requestIdleCallback: (cb: () => void) => idleTasks.push(cb),
  });
  assert.equal(readConsent(), null, 'No stored choice means no consent');
  assert.equal(loadAnalytics(), false, 'Analytics must not load on non-production hosts');
  assert.equal(gaScripts.length, 0);
  (g.window as { location: { hostname: string } }).location.hostname = 'rainbyte.studio';
  assert.equal(loadAnalytics(), true);
  // gtag.js waits for window load and then an idle moment; commands queue meanwhile.
  assert.equal(gaScripts.length, 0, 'gtag.js must not load before the page has loaded');
  loadListeners.forEach((cb) => cb());
  assert.equal(gaScripts.length, 0, 'gtag.js waits for an idle moment after load');
  idleTasks.splice(0).forEach((cb) => cb());
  assert.deepEqual(gaScripts, [`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`]);
  const layer = ((g.window as { dataLayer: IArguments[] }).dataLayer).map((a) => Array.from(a));
  const consentDefault = layer.find((a) => a[0] === 'consent' && a[1] === 'default')?.[2] as Record<string, string>;
  assert.equal(consentDefault.ad_storage, 'denied');
  assert.equal(consentDefault.ad_user_data, 'denied');
  assert.equal(consentDefault.ad_personalization, 'denied');
  const config = layer.find((a) => a[0] === 'config')?.[2] as Record<string, unknown>;
  assert.equal(config.send_page_view, false, 'Page views are sent manually after metadata');
  // Core Web Vitals go to GA4 only while consent is stored as granted.
  const lcp = { name: 'LCP', value: 2400.4, delta: 2400.4, id: 'v5-1', rating: 'good' };
  assert.equal(sendWebVital(lcp), false, 'No web vitals without stored consent');
  storage.set(CONSENT_STORAGE_KEY, 'granted');
  assert.equal(sendWebVital(lcp), true);
  assert.equal(sendWebVital({ name: 'CLS', value: 0.0123, delta: 0.0123, id: 'v5-2', rating: 'good' }), true);
  const vitals = ((g.window as { dataLayer: IArguments[] }).dataLayer).map((a) => Array.from(a)).filter((a) => a[0] === 'event');
  assert.deepEqual(vitals.map((a) => [a[1], (a[2] as Record<string, unknown>).value, (a[2] as Record<string, unknown>).metric_rating]), [['LCP', 2400, 'good'], ['CLS', 12, 'good']]);
  storage.set(CONSENT_STORAGE_KEY, 'denied');
  assert.equal(sendWebVital(lcp), false, 'Nothing is sent after consent is withdrawn');
  delete g.window;
  delete g.document;

  const bannerSource = read('src/components/ConsentBanner.tsx');
  assert.equal((bannerSource.match(/variant="glass"/g) || []).length, 2, 'Accept and Decline must have equal weight');
  assert.ok(read('src/components/Footer.tsx').includes('openConsentSettings'), 'Footer must reopen cookie settings');
  const appSrc = read('src/App.tsx');
  assert.ok(appSrc.includes("readConsent() === 'granted' && loadAnalytics()"), 'Analytics loads only with stored consent');
  assert.ok(appSrc.includes('<ConsentBanner onNavigate={handleNavigate} />'));

  // S13. Privacy & cookies page, self-hosted fonts (2026-12-04)
  assert.equal(parseExplorerRoute('/privacy', '', '', PROJECTS).view, 'privacy');
  assert.equal(parseExplorerRoute('/el/privacy', '', '', PROJECTS).view, 'privacy');
  assert.equal(buildExplorerUrl('privacy'), '/privacy');
  assert.equal(getRouteMeta('/privacy').canonical, 'https://rainbyte.studio/privacy');
  assert.equal(getRouteMeta('/el/privacy').title, SITE_CONTENT.el.seo.privacy.title);
  assert.ok(getSitemapPaths().includes('/privacy') && getSitemapPaths().includes('/el/privacy'));
  const [pEn, pEl] = [PRIVACY_COPY.en, PRIVACY_COPY.el];
  assert.deepEqual(pEn.sections.map((x) => x.id), pEl.sections.map((x) => x.id), 'EN/EL privacy sections must match');
  pEn.sections.forEach((sec, i) => {
    assert.equal(sec.paragraphs.length, pEl.sections[i].paragraphs.length, `${sec.id} paragraph parity`);
    assert.equal(sec.items?.length ?? 0, pEl.sections[i].items?.length ?? 0, `${sec.id} list parity`);
  });
  assert.deepEqual(pEn.storageRows.map((r) => r.name), pEl.storageRows.map((r) => r.name));
  // Every storage key the code writes must be disclosed, and vice versa.
  const disclosed = pEn.storageRows.flatMap((r) => r.name.split(',').map((n) => n.trim()));
  const codeKeys = [
    ['src/analytics/analytics.ts', 'rainbyte-analytics-consent'],
    ['src/context/LanguageContext.tsx', 'rainbyte-language'],
    ['src/context/ThemeContext.tsx', 'rainbyte-theme'],
    ['src/components/demos/demoPlayback.tsx', 'rainbyte-demo-motion'],
    ['src/components/ProjectInquiryWizard.tsx', 'rainbyte_inquiry_non_pii_draft_v1'],
    ['src/App.tsx', 'rainbyte_work_explorer_state'],
  ];
  for (const [file, key] of codeKeys) {
    assert.ok(read(file).includes(`'${key}'`), `${file} must still use ${key}`);
    assert.ok(disclosed.includes(key), `${key} must be listed in the privacy policy`);
  }
  assert.ok(disclosed.includes(`_ga_${GA_MEASUREMENT_ID.slice(2)}`), 'GA cookie name must match the measurement ID');
  for (const lang of ['en', 'el'] as const) {
    const text = JSON.stringify(PRIVACY_COPY[lang]);
    assert.ok(text.includes('hello@rainbyte.studio') && text.includes('dpa.gr'), `${lang} policy needs contact and authority`);
    assert.ok(text.includes('14'), `${lang} policy states analytics retention`);
    assert.ok(SITE_CONTENT[lang].footer.privacyLink && CONSENT_COPY[lang].policyLink);
  }
  for (const lang of ['en', 'el'] as const) {
    const who = PRIVACY_COPY[lang].sections[0].paragraphs[0];
    assert.ok(who.includes('153732409000') && who.includes('137914552') && who.includes('18863'), `${lang} controller details from GEMI`);
  }
  assert.ok(read('src/components/Footer.tsx').includes('BUSINESS_REGISTRY.gemiNumber'), 'Footer shows the GEMI number');
  assert.ok(!/fonts\.googleapis|fonts\.gstatic/.test(read('index.html')), 'Fonts must be self-hosted');
  {
    const fontTemplate = '<html lang="en"><head><title>x</title>' +
      '<link rel="preload" as="font" href="/assets/manrope-latin-400.woff2" crossorigin data-font-lang="en">' +
      '<link rel="preload" as="font" href="/assets/manrope-greek-400.woff2" crossorigin data-font-lang="el"></head></html>';
    const enFonts = renderHeadForRoute(fontTemplate, getRouteMeta('/work'));
    const elFonts = renderHeadForRoute(fontTemplate, getRouteMeta('/el/work'));
    assert.ok(enFonts.includes('manrope-latin-400') && !enFonts.includes('manrope-greek-400'), 'English pages preload Latin fonts only');
    assert.ok(elFonts.includes('manrope-greek-400') && !elFonts.includes('manrope-latin-400'), 'Greek pages preload Greek fonts only');
    assert.ok(read('src/index.css').includes("'Manrope Fallback'"), 'metric-matched fallback for Manrope');
  }
  for (const subset of ['@fontsource/manrope/latin-400.css', '@fontsource/manrope/greek-400.css', '@fontsource/space-grotesk/latin-700.css', '@fontsource/jetbrains-mono/greek-400.css']) {
    assert.ok(read('src/main.tsx').includes(subset), `self-hosted font subset ${subset}`);
  }
  assert.ok(read('src/components/Footer.tsx').includes("onNavigate('privacy')"));
  assert.ok(read('src/components/ConsentBanner.tsx').includes("onNavigate('privacy')"));
  assert.ok(read('src/components/ProjectInquiryWizard.tsx').includes("localizePath('/privacy', language)"));

  // S14. Favicons, web manifest and site-wide structured data for Google (2026-12-04)
  const pngSize = (rel: string) => {
    const buf = fs.readFileSync(path.join(root, rel));
    assert.equal(buf.toString('ascii', 1, 4), 'PNG', `${rel} must be a PNG`);
    return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  };
  const expectedIcons: [string, number][] = [
    ['public/favicon-96x96.png', 96],
    ['public/apple-touch-icon.png', 180],
    ['public/icon-192.png', 192],
    ['public/icon-512.png', 512],
    ['public/icon-512-maskable.png', 512],
    ['public/assets/brand/rainbyte_logo_square.png', 512],
  ];
  for (const [rel, size] of expectedIcons) assert.deepEqual(pngSize(rel), [size, size], `${rel} must be ${size}x${size}`);
  const ico = fs.readFileSync(path.join(root, 'public/favicon.ico'));
  assert.equal(ico.readUInt16LE(2), 1, 'favicon.ico must be an icon file');
  const icoSizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16] || 256);
  assert.ok(icoSizes.includes(48) && icoSizes.includes(32) && icoSizes.includes(16), 'favicon.ico needs 16, 32 and 48 px (Google uses multiples of 48)');
  assert.ok(read('public/favicon.svg').includes('prefers-color-scheme:dark'), 'SVG favicon adapts to dark mode');
  const indexHtml = read('index.html');
  for (const href of ['/favicon.ico', '/favicon.svg', '/favicon-96x96.png', '/apple-touch-icon.png', '/site.webmanifest']) {
    assert.ok(indexHtml.includes(`href="${href}"`), `index.html must link ${href}`);
  }
  const manifest = JSON.parse(read('public/site.webmanifest'));
  assert.equal(manifest.name, 'Rainbyte Studio');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, 'public', icon.src)), `${icon.src} exists`);
  assert.ok(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable'));
  const ld = JSON.parse(indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
  const website = ld['@graph'].find((n: Record<string, unknown>) => n['@type'] === 'WebSite');
  const org = ld['@graph'].find((n: Record<string, unknown>) => n['@type'] === 'ProfessionalService');
  assert.equal(website.name, 'Rainbyte Studio', 'Google site name');
  assert.equal(website.url, 'https://rainbyte.studio/');
  assert.equal(org.logo, 'https://rainbyte.studio/assets/brand/rainbyte_logo_square.png');
  assert.equal(org.taxID, '137914552');
  assert.equal(org.identifier.value, '153732409000');
  assert.ok(org.sameAs.length >= 3);

  // S15. Real 404s and security headers (2026-12-04)
  assert.equal(parseExplorerRoute('/asdf', '', '', PROJECTS).view, 'notfound');
  assert.equal(parseExplorerRoute('/el/asdf', '', '', PROJECTS).view, 'notfound');
  assert.equal(parseExplorerRoute('/', '', '', PROJECTS).view, 'home');
  for (const ok of ['/', '/el', '/home', '/work', '/el/work', '/services', '/studio', '/contact', '/privacy', '/el/privacy', '/project/yillee', '/el/project/heyroq', '/work/alongby', '/services/']) {
    assert.equal(getRouteStatus(ok), 200, `${ok} must be 200`);
  }
  for (const missing of ['/asdf', '/el/asdf', '/project/unknown', '/el/project/unknown', '/project/draft-fixture', '/project/%E0%A4%A', '/wp-admin', '/index.php']) {
    assert.equal(getRouteStatus(missing), 404, `${missing} must be 404`);
  }
  const nf = getRouteMeta('/asdf');
  assert.ok(nf.noindex && nf.title === SITE_CONTENT.en.seo.notFound.title);
  assert.equal(getRouteMeta('/el/asdf').title, SITE_CONTENT.el.seo.notFound.title);
  assert.ok(getRouteMeta('/project/unknown').noindex, 'Unknown project shows Work but is noindex');
  assert.ok(!getRouteMeta('/work').noindex && !getRouteMeta('/').noindex);
  const nfHtml = renderHeadForRoute(template, nf);
  assert.ok(nfHtml.includes('<meta name="robots" content="noindex" />'));
  assert.ok(!nfHtml.includes('hreflang='), 'Not-found pages carry no hreflang');
  const backToOk = renderHeadForRoute(nfHtml, getRouteMeta('/work'));
  assert.ok(!backToOk.includes('name="robots"'), 'robots noindex must not leak into other pages');

  const fixtureDist = fs.mkdtempSync(path.join(os.tmpdir(), 'rainbyte-dist-'));
  fs.writeFileSync(path.join(fixtureDist, 'index.html'), template);
  fs.mkdirSync(path.join(fixtureDist, 'assets'));
  fs.writeFileSync(path.join(fixtureDist, 'assets', 'index-abc123.css'), 'body{color:#17181b}'.repeat(200));
  fs.writeFileSync(path.join(fixtureDist, 'robots.txt'), 'User-agent: *\n');
  const prodApp = await createAppServer({ isProduction: true, mountViteInDev: false, distPath: fixtureDist });
  const prodServer = prodApp.listen(0);
  try {
    const { port } = prodServer.address() as { port: number };
    const get = (p: string) => fetch(`http://127.0.0.1:${port}${p}`, { redirect: 'manual' });
    const home = await get('/');
    assert.equal(home.status, 200);
    assert.equal(home.headers.get('strict-transport-security'), 'max-age=31536000');
    assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(home.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(home.headers.get('permissions-policy')?.includes('camera=()'));
    assert.ok(home.headers.get('content-security-policy')?.startsWith("frame-ancestors 'self'"));
    const ro = home.headers.get('content-security-policy-report-only') || '';
    assert.ok(ro.includes("default-src 'self'") && ro.includes('https://www.googletagmanager.com') && ro.includes('report-uri /api/csp-report'));
    // Bundles are compressed and hashed assets are cached long-term; HTML is not.
    const zipped = await fetch(`http://127.0.0.1:${port}/assets/index-abc123.css`, { headers: { 'Accept-Encoding': 'br, gzip' } });
    assert.equal(zipped.status, 200);
    assert.ok(['br', 'gzip'].includes(zipped.headers.get('content-encoding') || ''), 'CSS must be compressed');
    assert.equal(zipped.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    assert.equal((await zipped.text()).length, 'body{color:#17181b}'.length * 200);
    assert.equal(home.headers.get('cache-control'), 'no-cache', 'HTML must revalidate');
    assert.ok(!(await get('/robots.txt')).headers.get('cache-control')?.includes('immutable'), 'Only /assets is immutable');
    const missing = await get('/asdf');
    assert.equal(missing.status, 404);
    assert.ok((await missing.text()).includes('noindex'));
    const elMissing = await get('/el/asdf');
    assert.equal(elMissing.status, 404);
    assert.ok((await elMissing.text()).includes('<html lang="el"'));
    assert.equal((await get('/project/unknown')).status, 404);
    assert.equal((await get('/el/privacy')).status, 200);
    assert.equal((await get('/project/playlab')).status, 301, 'Retired slugs still redirect');
    const apiMissing = await get('/api/nope');
    assert.equal(apiMissing.status, 404);
    assert.ok(apiMissing.headers.get('content-type')?.includes('application/json'));
    const csp = await fetch(`http://127.0.0.1:${port}/api/csp-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/csp-report' },
      body: JSON.stringify({ 'csp-report': { 'effective-directive': 'script-src', 'blocked-uri': 'https://evil.example/x.js?token=secret' } }),
    });
    assert.equal(csp.status, 204);
  } finally {
    prodServer.close();
    fs.rmSync(fixtureDist, { recursive: true, force: true });
  }
  assert.ok(read('src/App.tsx').includes("<NotFoundView onNavigate={handleNavigate} />"));

  // Owner requests 2026-12-05: no email under the Contact CTA; founder name in full.
  assert.ok(!read('src/components/ContactCTA.tsx').includes('mailto:'), 'The Contact CTA shows no email address');
  assert.equal(SITE_CONTENT.en.studio.founder.name, 'Nikolaos Kalogerogiannis');
  assert.equal(SITE_CONTENT.el.studio.founder.name, 'Νικόλαος Καλογερόγιαννης');
  assert.ok(read('index.html').includes('"name": "Nikolaos Kalogerogiannis"'), 'JSON-LD founder name matches the Studio page');

  console.log('All SEO, redirect, pause-control, product feature and regression tests passed (15 suites).');
}

runPortfolioExplorerTests();
await runInquiryAndFinderTests();
await runSeoAndProductFeatureTests();

