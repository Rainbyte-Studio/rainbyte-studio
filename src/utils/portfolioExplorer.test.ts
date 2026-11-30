import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CONTACT_EMAILS,
  PROJECTS,
  PUBLISHED_PROJECTS,
  STUDIO_EMAIL,
  SUPPORT_EMAIL,
} from '../data/projects';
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

function runPortfolioExplorerTests() {
  // 1. Portfolio Data Integrity & Draft / Published Separation
  assert.equal(
    PROJECTS.length,
    16,
    'Expected all 16 portfolio records to be preserved in PROJECTS'
  );
  assert.equal(
    PUBLISHED_PROJECTS.length,
    14,
    'Expected 14 published projects in PUBLISHED_PROJECTS'
  );
  assert.equal(
    getPublishedProjects(PROJECTS).length,
    14,
    'getPublishedProjects(PROJECTS) must return 14 published projects'
  );

  const nafsi = PROJECTS.find((p) => p.id === 'nafsi-shipyard');
  const creativePencil = PROJECTS.find((p) => p.id === 'creative-pencil');
  assert.ok(nafsi, 'NAFSI Shipyard record must remain preserved in PROJECTS');
  assert.ok(
    creativePencil,
    'Creative Pencil record must remain preserved in PROJECTS'
  );
  assert.equal(nafsi.visibility, 'draft');
  assert.equal(nafsi.published, false);
  assert.equal(isProjectPublished(nafsi), false);
  assert.ok(nafsi.overview.length > 0 && nafsi.behanceUrl.length > 0);

  assert.equal(creativePencil.visibility, 'draft');
  assert.equal(creativePencil.published, false);
  assert.equal(isProjectPublished(creativePencil), false);
  assert.ok(
    creativePencil.overview.length > 0 && creativePencil.behanceUrl.length > 0
  );

  // Verify neither draft project is in PUBLISHED_PROJECTS
  assert.ok(!PUBLISHED_PROJECTS.some((p) => p.id === 'nafsi-shipyard'));
  assert.ok(!PUBLISHED_PROJECTS.some((p) => p.id === 'creative-pencil'));

  // Verify all 14 published projects have real cover images and visibility === 'published'
  for (const pub of PUBLISHED_PROJECTS) {
    assert.equal(pub.visibility, 'published');
    assert.equal(pub.published, true);
    assert.equal(isProjectPublished(pub), true);
    assert.ok(pub.coverImage, `Published project ${pub.id} must have a coverImage`);
  }

  // Verify the 4 projects with real covers and empty galleries remain published
  const singleVisualIds = [
    'the-lock-game',
    'adaptiveclima',
    'stelios-makris-photography',
    'manolias-art',
  ];
  for (const id of singleVisualIds) {
    const found = PUBLISHED_PROJECTS.find((p) => p.id === id);
    assert.ok(found, `Expected ${id} to remain published`);
    assert.equal(found.galleryImages.length, 0);
  }

  const playlab = PUBLISHED_PROJECTS.find((p) => p.id === 'playlab');
  assert.ok(playlab, 'PlayLab project must exist in PUBLISHED_PROJECTS');
  assert.equal(playlab.title, 'PlayLab', 'Project title must be PlayLab');

  // 2. Dynamic Multi-Category Mapping & Counts (Published Projects Only)
  assert.equal(getCategoryCount(PROJECTS, 'all'), 14);
  assert.equal(getCategoryCount(PROJECTS, 'web'), 7);
  assert.equal(getCategoryCount(PROJECTS, 'branding'), 9);
  assert.equal(getCategoryCount(PROJECTS, 'applications'), 1);
  assert.equal(getCategoryCount(PROJECTS, 'interactive'), 1);

  assert.equal(getCategoryCount(PUBLISHED_PROJECTS, 'all'), 14);
  assert.equal(getCategoryCount(PUBLISHED_PROJECTS, 'web'), 7);
  assert.equal(getCategoryCount(PUBLISHED_PROJECTS, 'branding'), 9);
  assert.equal(getCategoryCount(PUBLISHED_PROJECTS, 'applications'), 1);
  assert.equal(getCategoryCount(PUBLISHED_PROJECTS, 'interactive'), 1);

  const adaptiveLab = PUBLISHED_PROJECTS.find((p) => p.id === 'adaptivelab')!;
  assert.deepEqual(getProjectCategories(adaptiveLab), ['web', 'branding']);

  // 3. Filtering & Bilingual Search (Excludes Draft Projects)
  const brandingResults = filterAndSearchProjects(PROJECTS, 'branding', '');
  assert.equal(brandingResults.length, 9);
  assert.ok(brandingResults.some((p) => p.id === 'agricare'));
  assert.ok(brandingResults.some((p) => p.id === 'adaptivelab'));
  assert.ok(!brandingResults.some((p) => p.id === 'creative-pencil'));

  // Searching for draft project titles must return 0 public matches
  const nafsiSearch = filterAndSearchProjects(PROJECTS, 'all', 'nafsi');
  assert.ok(!nafsiSearch.some((p) => p.id === 'nafsi-shipyard'));
  const pencilSearch = filterAndSearchProjects(
    PROJECTS,
    'all',
    'creative pencil'
  );
  assert.equal(pencilSearch.length, 0);

  const playlabSearch = filterAndSearchProjects(PROJECTS, 'all', 'playlab');
  assert.equal(playlabSearch.length, 1);
  assert.equal(playlabSearch[0].id, 'playlab');

  // Mixed case & whitespace padding
  const paddedMixedSearch = filterAndSearchProjects(
    PROJECTS,
    'all',
    '   PlAyLaB   '
  );
  assert.equal(paddedMixedSearch.length, 1);
  assert.equal(paddedMixedSearch[0].id, 'playlab');

  // Whitespace-only query returns all published category items
  const whitespaceOnlySearch = filterAndSearchProjects(PROJECTS, 'web', '    ');
  assert.equal(whitespaceOnlySearch.length, 7);

  // Special character query handles safely without regex errors
  const specialCharsSearch = filterAndSearchProjects(
    PROJECTS,
    'all',
    '[(*+?^$\\.|)]'
  );
  assert.equal(specialCharsSearch.length, 0);

  // Greek accent-insensitive search for "παιχνιδια" (matches "Παιχνίδια")
  const greekGameSearch = filterAndSearchProjects(PROJECTS, 'all', 'παιχνιδια');
  assert.ok(
    greekGameSearch.some((p) => p.id === 'the-lock-game'),
    'Greek search without accents should match The Lock. The Game.'
  );

  // Combined category + search
  const combinedMatch = filterAndSearchProjects(
    PROJECTS,
    'branding',
    'scrabble'
  );
  assert.equal(combinedMatch.length, 1);
  assert.equal(combinedMatch[0].id, 'konstantina-mamali');

  const noMatch = filterAndSearchProjects(
    PROJECTS,
    'interactive',
    'shipyard'
  );
  assert.equal(noMatch.length, 0);

  // 4. Deterministic Related Projects (Never Recommends Draft Projects)
  for (const project of PUBLISHED_PROJECTS) {
    const related = getRelatedProjects(project, PROJECTS, 3);
    assert.ok(related.length <= 3, 'Should return at most 3 related projects');
    assert.ok(
      related.every((r) => r.project.id !== project.id),
      'Related projects must exclude the current project'
    );
    assert.ok(
      related.every((r) => isProjectPublished(r.project)),
      'Related projects must never include draft projects'
    );
    const uniqueIds = new Set(related.map((r) => r.project.id));
    assert.equal(
      uniqueIds.size,
      related.length,
      'Related projects must not contain duplicates'
    );
  }

  // Verify adaptiveLab relates strongly to adaptiveLab Logo Design & adaptiveClima
  const adaptiveLabRelated = getRelatedProjects(adaptiveLab, PROJECTS, 3);
  assert.ok(
    adaptiveLabRelated.some((r) => r.project.id === 'adaptivelab-logo-design'),
    'adaptiveLab should recommend adaptiveLab Logo Design'
  );
  assert.ok(
    adaptiveLabRelated.some((r) => r.project.id === 'adaptiveclima'),
    'adaptiveLab should recommend adaptiveClima'
  );

  // Verify NEMEP Shipyard relates to NEMEP Shipyard Logo Design and never NAFSI Shipyard
  const nemepWeb = PUBLISHED_PROJECTS.find((p) => p.id === 'nemep-shipyard')!;
  const nemepRelated = getRelatedProjects(nemepWeb, PROJECTS, 3);
  assert.ok(
    nemepRelated.some((r) => r.project.id === 'nemep-shipyard-logo-design'),
    'NEMEP Shipyard should recommend NEMEP Shipyard Logo Design'
  );
  assert.ok(
    !nemepRelated.some((r) => r.project.id === 'nafsi-shipyard'),
    'NEMEP Shipyard must not recommend draft project NAFSI Shipyard'
  );

  // 5. Next / Previous Navigation (Published Projects Only)
  const firstNav = getAdjacentProjects(PUBLISHED_PROJECTS[0].id, PROJECTS);
  assert.equal(firstNav.currentIndex, 0);
  assert.equal(firstNav.total, 14);
  assert.equal(
    firstNav.previous.id,
    PUBLISHED_PROJECTS[PUBLISHED_PROJECTS.length - 1].id
  );
  assert.equal(firstNav.next.id, PUBLISHED_PROJECTS[1].id);

  for (const pub of PUBLISHED_PROJECTS) {
    const nav = getAdjacentProjects(pub.id, PROJECTS);
    assert.equal(nav.total, 14);
    assert.ok(isProjectPublished(nav.previous));
    assert.ok(isProjectPublished(nav.next));
    assert.notEqual(nav.previous.id, 'nafsi-shipyard');
    assert.notEqual(nav.previous.id, 'creative-pencil');
    assert.notEqual(nav.next.id, 'nafsi-shipyard');
    assert.notEqual(nav.next.id, 'creative-pencil');
  }

  // 6. URL State Parsing, Draft Route Blocking & In-Page Anchor Immunity
  const parsedBranding = parseExplorerRoute(
    '/work',
    '?category=branding',
    '',
    PROJECTS
  );
  assert.equal(parsedBranding.view, 'work');
  assert.equal(parsedBranding.category, 'branding');
  assert.equal(parsedBranding.search, '');

  const parsedSearch = parseExplorerRoute(
    '/work',
    '?search=playlab',
    '',
    PROJECTS
  );
  assert.equal(parsedSearch.view, 'work');
  assert.equal(parsedSearch.category, 'all');
  assert.equal(parsedSearch.search, 'playlab');

  const parsedInvalidCategory = parseExplorerRoute(
    '/work',
    '?category=nonexistent',
    '',
    PROJECTS
  );
  assert.equal(parsedInvalidCategory.category, 'all');

  const parsedProject = parseExplorerRoute(
    '/project/playlab',
    '',
    '',
    PROJECTS
  );
  assert.equal(parsedProject.view, 'project');
  assert.equal(parsedProject.projectId, 'playlab');

  // Direct URLs to draft projects must be blocked and resolve to `/work`
  const draftRoute1 = parseExplorerRoute(
    '/project/nafsi-shipyard',
    '',
    '',
    PROJECTS
  );
  assert.equal(draftRoute1.view, 'work');
  assert.equal(draftRoute1.projectId, undefined);

  const draftRoute2 = parseExplorerRoute(
    '/work/nafsi-shipyard',
    '',
    '',
    PROJECTS
  );
  assert.equal(draftRoute2.view, 'work');
  assert.equal(draftRoute2.projectId, undefined);

  const draftRoute3 = parseExplorerRoute(
    '/project/creative-pencil',
    '',
    '',
    PROJECTS
  );
  assert.equal(draftRoute3.view, 'work');
  assert.equal(draftRoute3.projectId, undefined);

  const draftRoute4 = parseExplorerRoute(
    '/work/creative-pencil',
    '',
    '',
    PROJECTS
  );
  assert.equal(draftRoute4.view, 'work');
  assert.equal(draftRoute4.projectId, undefined);

  const draftHashRoute = parseExplorerRoute(
    '/',
    '',
    '#/project/nafsi-shipyard',
    PROJECTS
  );
  assert.equal(draftHashRoute.view, 'work');
  assert.equal(draftHashRoute.projectId, undefined);

  // Hash-based route support (e.g. #/work?category=interactive)
  const parsedHashRoute = parseExplorerRoute(
    '/',
    '',
    '#/work?category=interactive',
    PROJECTS
  );
  assert.equal(parsedHashRoute.view, 'work');
  assert.equal(parsedHashRoute.category, 'interactive');

  // In-page anchor hash must NOT clobber current pathname/query
  const parsedInPageAnchorOnWork = parseExplorerRoute(
    '/work',
    '?category=branding',
    '#site-footer',
    PROJECTS
  );
  assert.equal(parsedInPageAnchorOnWork.view, 'work');
  assert.equal(parsedInPageAnchorOnWork.category, 'branding');

  const parsedInPageAnchorOnContact = parseExplorerRoute(
    '/contact',
    '',
    '#contact-form-section',
    PROJECTS
  );
  assert.equal(parsedInPageAnchorOnContact.view, 'contact');

  assert.equal(
    buildExplorerUrl('work', { category: 'branding', search: '' }),
    '/work?category=branding'
  );
  assert.equal(
    buildExplorerUrl('work', { category: 'all', search: 'playlab' }),
    '/work?search=playlab'
  );
  assert.equal(
    buildExplorerUrl('work', { category: 'all', search: '' }),
    '/work'
  );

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
  const agricare = PUBLISHED_PROJECTS.find((p) => p.id === 'agricare')!;
  const theLockGame = PUBLISHED_PROJECTS.find((p) => p.id === 'the-lock-game')!;
  assert.equal(
    getProjectCoverFitClass(adaptiveLab),
    'object-cover object-center'
  );
  assert.equal(getProjectCoverFitClass(agricare), 'object-cover object-center');
  assert.equal(
    getProjectCoverFitClass(theLockGame),
    'object-cover object-center'
  );
  assert.ok(
    getGalleryImageFitClass(
      agricare,
      '/assets/projects/agricare/logo_primary.png'
    ).includes('object-contain'),
    'Square logo gallery plate should use object-contain to prevent logo clipping'
  );
  assert.equal(
    getGalleryImageFitClass(
      playlab,
      '/assets/projects/playlab/screenshot_001.png'
    ),
    'object-cover object-top'
  );
  assert.equal(
    getGalleryImageFitClass(
      adaptiveLab,
      '/assets/projects/adaptivelab/gallery_01.jpg'
    ),
    'object-cover object-center'
  );

  // 9. Internal Portfolio Asset Integrity Audit (COMPLETE / PARTIAL / PLACEHOLDER ONLY / BROKEN)
  const assetAudits = auditPortfolioAssets(PROJECTS);
  assert.equal(assetAudits.length, 16);

  const brokenProjects = assetAudits.filter((a) => a.status === 'BROKEN');
  assert.equal(
    brokenProjects.length,
    0,
    `Expected 0 BROKEN projects, found: ${brokenProjects
      .map((b) => b.projectId)
      .join(', ')}`
  );

  const completeProjects = assetAudits.filter((a) => a.status === 'COMPLETE');
  const partialProjects = assetAudits.filter((a) => a.status === 'PARTIAL');
  const placeholderProjects = assetAudits.filter(
    (a) => a.status === 'PLACEHOLDER ONLY'
  );

  assert.equal(completeProjects.length, 10, 'Expected 10 COMPLETE projects');
  assert.equal(partialProjects.length, 4, 'Expected 4 PARTIAL projects');
  assert.equal(
    placeholderProjects.length,
    2,
    'Expected 2 PLACEHOLDER ONLY draft projects'
  );
  assert.deepEqual(
    placeholderProjects.map((p) => p.projectId),
    ['nafsi-shipyard', 'creative-pencil']
  );

  // All published projects must be visually verified (COMPLETE or PARTIAL)
  const publishedAudits = auditPortfolioAssets(PUBLISHED_PROJECTS);
  assert.equal(publishedAudits.length, 14);
  assert.ok(publishedAudits.every((a) => a.isVisuallyVerified));

  // Verify NEMEP Shipyard and NEMEP Shipyard Logo Design are both COMPLETE and have distinct cover files
  const nemepWebAudit = auditProjectAssets(
    PUBLISHED_PROJECTS.find((p) => p.id === 'nemep-shipyard')!
  );
  const nemepLogoAudit = auditProjectAssets(
    PUBLISHED_PROJECTS.find((p) => p.id === 'nemep-shipyard-logo-design')!
  );
  assert.equal(nemepWebAudit.status, 'COMPLETE');
  assert.equal(nemepLogoAudit.status, 'COMPLETE');

  // 10. Verified Disk Asset Integrity, Zero Developer Messages in Public UI & Bilingual Completeness
  const publicDir = path.resolve(process.cwd(), 'public');
  const srcDir = path.resolve(process.cwd(), 'src');

  const nemepWebCoverSize = fs.statSync(
    path.join(publicDir, '/assets/projects/nemep/cover.jpg')
  ).size;
  const nemepLogoCoverSize = fs.statSync(
    path.join(publicDir, '/assets/projects/nemep-logo/cover.jpg')
  ).size;
  assert.notEqual(
    nemepWebCoverSize,
    nemepLogoCoverSize,
    'NEMEP Shipyard web cover and NEMEP Logo Design cover must be distinct image files'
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

  for (const project of PROJECTS) {
    const audit = auditProjectAssets(project);
    if (audit.hasRealCover) {
      assert.ok(project.coverImage);
      const coverDiskPath = path.join(publicDir, project.coverImage);
      assert.ok(
        fs.existsSync(coverDiskPath),
        `Missing cover image on disk for ${project.id}: ${project.coverImage}`
      );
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
    gameRec.recommendedProjects.some((p) => p.id === 'the-lock-game'),
    'Game recommendation should include The Lock. The Game.'
  );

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
    PROJECTS,
    16
  );
  assert.ok(
    !allPossibleServiceCombos.some((p) => p.id === 'nafsi-shipyard'),
    'Service Finder must never recommend draft project nafsi-shipyard'
  );
  assert.ok(
    !allPossibleServiceCombos.some((p) => p.id === 'creative-pencil'),
    'Service Finder must never recommend draft project creative-pencil'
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
      referenceUrl: 'https://playlab.gr',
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
  const playlabProj = PUBLISHED_PROJECTS.find((p) => p.id === 'playlab')!;
  const playlabServices = getServicesForProject(playlabProj);
  assert.ok(playlabServices.includes('web-design-dev'));

  const adaptiveClimaProj = PUBLISHED_PROJECTS.find(
    (p) => p.id === 'adaptiveclima'
  )!;
  assert.ok(
    getServicesForProject(adaptiveClimaProj).includes('web-applications')
  );

  const lockGameProj = PUBLISHED_PROJECTS.find(
    (p) => p.id === 'the-lock-game'
  )!;
  assert.ok(getServicesForProject(lockGameProj).includes('games-interactive'));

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
    referenceProjectId: 'adaptivelab',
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
        assert.equal(record.referenceProjectId, 'adaptivelab');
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

runPortfolioExplorerTests();
runInquiryAndFinderTests();

