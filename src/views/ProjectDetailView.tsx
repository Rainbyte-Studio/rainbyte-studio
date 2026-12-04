import React, { useEffect, useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  ShieldCheck,
  LayoutGrid,
  Sparkles,
  PlayCircle,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Project, ProjectCategory } from '../types/portfolio';
import { InquiryLaunchContext } from '../types/inquiry';
import { PUBLISHED_PROJECTS } from '../data/projects';
import { SITE_CONTENT } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { ProjectMediaArt } from '../components/ProjectMediaArt';
import { ProjectStatusBadge } from '../components/ProjectStatusBadge';
import { PRODUCT_COPY, getLocalizedCaseStudy } from '../data/productCopy';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectQuickViewModal } from '../components/ProjectQuickViewModal';
import { GlassButton, GlassModal, GlassPanel } from '../components/glass';
import {
  getAdjacentProjects,
  getCategoryDisplayLabel,
  getGalleryImageFitClass,
  getProjectCategories,
  getProjectCoverFitClass,
  getRelatedProjects,
  isProjectPublished,
} from '../utils/portfolioExplorer';
import { getServicesForProject } from '../utils/serviceMatching';

interface ProjectDetailViewProps {
  projectId: string;
  onNavigate: (view: string, projectId?: string, filter?: ProjectCategory) => void;
  onStartInquiry?: (context: InquiryLaunchContext) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  projectId,
  onNavigate,
  onStartInquiry,
}) => {
  const { language } = useLanguage();
  const copy = SITE_CONTENT[language].projectDetail;
  const productCopy = PRODUCT_COPY[language];
  const [mediaView, setMediaView] = useState<'demo' | 'screenshots'>('demo');
  const shouldReduceMotion = useReducedMotion();

  const requestedPublishedProject = useMemo(
    () =>
      PUBLISHED_PROJECTS.find(
        (p) =>
          (p.id === projectId || p.slug === projectId) && isProjectPublished(p)
      ) || null,
    [projectId]
  );

  const {
    previous: previousProject,
    next: nextProject,
    currentIndex,
    total,
  } = useMemo(
    () =>
      getAdjacentProjects(
        requestedPublishedProject?.id || PUBLISHED_PROJECTS[0].id,
        PUBLISHED_PROJECTS
      ),
    [requestedPublishedProject]
  );

  const project = requestedPublishedProject || PUBLISHED_PROJECTS[0];

  const [coverError, setCoverError] = useState(false);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState<string | null>(
    null
  );
  const [quickViewProject, setQuickViewProject] = useState<Project | null>(null);

  useEffect(() => {
    if (!requestedPublishedProject) {
      onNavigate('work');
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    setCoverError(false);
    setSelectedGalleryImage(null);
    setQuickViewProject(null);
    setMediaView('demo');
  }, [projectId, requestedPublishedProject, onNavigate]);

  const relatedMatches = useMemo(
    () => getRelatedProjects(project, PUBLISHED_PROJECTS, 3),
    [project]
  );

  const projectCategories = useMemo(
    () => getProjectCategories(project),
    [project]
  );

  if (!requestedPublishedProject) {
    return null;
  }

  const hasRealCover = Boolean(project.coverImage && !coverError);
  const isProduct = project.mediaKind === 'live-demo';
  const hasScreenshots = isProduct && project.galleryImages.length > 0;
  const caseStudy = getLocalizedCaseStudy(project, language);

  const localized = language === 'el' && project.el ? project.el : null;
  const categoryLabel = localized
    ? localized.categoryLabel
    : project.categoryLabel;
  const subtitle = localized ? localized.subtitle : project.subtitle;
  const overview = localized ? localized.overview : project.overview;
  const clientContext = localized
    ? localized.clientContext
    : project.clientContext;
  const creativeObjective = localized
    ? localized.creativeObjective
    : project.challenge;
  const designApproach = localized
    ? localized.designApproach
    : project.solution;
  const deliverables = localized ? localized.deliverables : project.deliverables;
  const servicesProvided = localized
    ? localized.servicesProvided
    : project.technologies;

  const formattedIndex = `${String(currentIndex + 1).padStart(2, '0')} / ${String(
    total
  ).padStart(2, '0')}`;

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-12">
      {/* Top Back-to-Work Control, Archive Position & Verification Status */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 mb-8 flex flex-wrap items-center justify-between gap-4">
        <GlassButton
          variant="glass"
          size="sm"
          onClick={() => onNavigate('work')}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>{copy.backToWork}</span>
        </GlassButton>

        <div className="type-meta flex flex-wrap items-center gap-3 text-[#5A5D65] dark:text-[#A1A4AE] min-w-0">
          <span className="tabular-nums font-medium text-[#17181B] dark:text-[#F5F5F7]">
            {formattedIndex}
          </span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1.5 type-meta-category text-[#0066DD] dark:text-[#64AAFF]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{copy.verifiedBadge}</span>
          </span>
        </div>
      </div>

      {/* Main Project Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
        {/* Header Block: Oversized Editorial Title & Clean Metadata */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl mb-12 sm:mb-14 min-w-0"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#5A5D65] dark:text-[#A1A4AE] mb-4">
            <span className="type-meta-category text-[#17181B] dark:text-[#F5F5F7]">
              {categoryLabel}
            </span>
            <span aria-hidden="true" className="type-meta">
              ·
            </span>
            <span className="type-meta">
              {copy.clientLabel}: {project.client}
            </span>
            {project.year && (
              <>
                <span aria-hidden="true" className="type-meta">
                  ·
                </span>
                <span className="type-meta tabular-nums">{project.year}</span>
              </>
            )}
            <span aria-hidden="true" className="type-meta">
              ·
            </span>
            <span className="type-meta">{project.location}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5 sm:mb-6">
            <h1 className="type-display-lg text-[#17181B] dark:text-[#F5F5F7]">
              {project.title}
            </h1>
            <ProjectStatusBadge project={project} />
          </div>

          <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE] max-w-[58ch]">
            {subtitle}
          </p>

          {/* Action Links — Responsive on 320px viewports */}
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-3.5">
            <GlassButton
              variant="primary"
              size="md"
              onClick={() => {
                if (onStartInquiry) {
                  onStartInquiry({
                    mode: 'inquiry',
                    source: 'portfolio-project',
                    referenceProjectId: project.id,
                    preselectedServices: getServicesForProject(project),
                    skipStep1IfPreselected: true,
                  });
                } else {
                  onNavigate('contact');
                }
              }}
              className="w-full sm:w-auto justify-center"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {language === 'el'
                  ? 'Ξεκινήστε Παρόμοιο Έργο'
                  : 'Start a Similar Project'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </GlassButton>

            {project.status === 'beta' && project.betaSignupUrl && (
              <a
                href={project.betaSignupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="type-button w-full sm:w-auto max-w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full liquid-glass-interactive text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 text-xs sm:text-sm transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <PlayCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">{productCopy.joinBeta}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only">{productCopy.opensProductSite}</span>
              </a>
            )}

            {project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="type-button w-full sm:w-auto max-w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full liquid-glass-interactive text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 text-xs sm:text-sm transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isProduct ? productCopy.visitProduct : copy.visitWebsiteLabel} (
                  {new URL(project.projectUrl).hostname})
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </a>
            )}
            {project.behanceUrl && (
              <a
                href={project.behanceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="type-button w-full sm:w-auto max-w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full liquid-glass-interactive text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 text-xs sm:text-sm text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <span className="truncate">{copy.behanceCaseStudyLabel}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            )}
          </div>

          {project.status === 'beta' && project.betaSignupUrl && (
            <p className="mt-3 type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] max-w-[58ch]">
              {productCopy.betaNote}
            </p>
          )}
        </motion.div>

        {/* Demo / Screenshots switch (live-demo products with approved screenshots) */}
        {hasScreenshots && (
          <div
            role="group"
            aria-label={productCopy.mediaSwitchLabel}
            className="inline-flex p-1 mb-4 rounded-full liquid-glass-pill"
          >
            {(['demo', 'screenshots'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={mediaView === option}
                onClick={() => setMediaView(option)}
                className={`type-button min-h-[36px] px-4 rounded-full text-xs sm:text-sm cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                  mediaView === option
                    ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113]'
                    : 'text-[#5A5D65] dark:text-[#A1A4AE]'
                }`}
              >
                {option === 'demo' ? productCopy.viewDemo : productCopy.viewScreenshots}
              </button>
            ))}
          </div>
        )}

        {/* Large Clear Hero Project Cover */}
        <div className="relative w-full h-[300px] sm:h-[460px] md:h-[580px] rounded-3xl overflow-hidden border border-black/[0.08] dark:border-white/[0.10] mb-14 sm:mb-16 shadow-xl bg-[#EFEFF2] dark:bg-[#141518] flex items-center justify-center">
          {hasScreenshots && mediaView === 'screenshots' ? (
            <img
              src={project.galleryImages[0]}
              alt={`${project.title} — ${productCopy.viewScreenshots}`}
              decoding="async"
              className="w-full h-full object-contain"
            />
          ) : hasRealCover ? (
            <img
              src={project.coverImage}
              alt={`${project.title} — ${categoryLabel}`}
              onError={() => setCoverError(true)}
              referrerPolicy="no-referrer"
              decoding="async"
              fetchPriority="high"
              className={`w-full h-full ${getProjectCoverFitClass(project)}`}
            />
          ) : (
            <ProjectMediaArt
              artKey={project.artKey || ''}
              project={project}
              variant="hero"
              interactive={false}
            />
          )}
        </div>

        {/* Project Quick Specs Strip */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6 py-8 border-y border-black/[0.08] dark:border-white/[0.10] mb-16 sm:mb-20">
          <div className="min-w-0">
            <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-1.5">
              {copy.disciplineLabel}
            </span>
            <span className="type-meta-category text-[#17181B] dark:text-[#F5F5F7] block break-words">
              {categoryLabel}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-1.5">
              {copy.clientLabel}
            </span>
            <span className="type-meta-category text-[#17181B] dark:text-[#F5F5F7] block break-words">
              {project.client}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-1.5">
              {copy.locationLabel}
            </span>
            <span className="type-meta text-[#17181B] dark:text-[#F5F5F7] block break-words">
              {project.location}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-1.5">
              {copy.sourceLabel}
            </span>
            <span className="type-meta text-[#17181B] dark:text-[#F5F5F7] truncate block">
              {project.sourceAttribution}
            </span>
          </div>
        </div>

        {/* Content Section: 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 mb-20 sm:mb-24">
          {/* Left Column: Structured Storytelling */}
          <div className="lg:col-span-8 min-w-0 space-y-10 sm:space-y-12">
            <div>
              <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-4">
                {copy.introductionHeading}
              </h2>
              <p className="type-body-lg text-[#17181B] dark:text-[#F5F5F7] max-w-[64ch]">
                {overview}
              </p>
            </div>

            {clientContext && (
              <div>
                <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-3">
                  {copy.clientContextHeading}
                </h3>
                <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] max-w-[65ch]">
                  {clientContext}
                </p>
              </div>
            )}

            {caseStudy.studioUse && (
              <div className="rounded-3xl border border-[#0066DD]/20 dark:border-[#64AAFF]/25 bg-[#0066DD]/[0.05] dark:bg-[#0A84FF]/[0.08] p-5 sm:p-6 max-w-[65ch]">
                <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-2">
                  {productCopy.studioUseHeading}
                </h3>
                <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
                  {caseStudy.studioUse}
                </p>
              </div>
            )}

            {creativeObjective && (
              <div>
                <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-3">
                  {copy.creativeObjectiveHeading}
                </h3>
                <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] max-w-[65ch]">
                  {creativeObjective}
                </p>
              </div>
            )}

            {designApproach && (
              <div>
                <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-3">
                  {copy.designApproachHeading}
                </h3>
                <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] max-w-[65ch]">
                  {designApproach}
                </p>
              </div>
            )}

            {caseStudy.highlights.length > 0 && (
              <div>
                <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-3">
                  {productCopy.highlightsHeading}
                </h3>
                <ul className="space-y-2.5 max-w-[65ch]">
                  {caseStudy.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 type-body text-[#5A5D65] dark:text-[#A1A4AE]">
                      <span aria-hidden="true" className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#0066DD] dark:bg-[#64AAFF] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Deliverables Checklist */}
            <div className="pt-8 border-t border-black/[0.08] dark:border-white/[0.10]">
              <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-5">
                {copy.deliverablesHeading}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {deliverables.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] min-w-0"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0066DD] dark:text-[#64AAFF] shrink-0 mt-0.5" />
                    <span className="type-meta-category text-[#17181B] dark:text-[#F5F5F7] break-words">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Verified Categories, Relevant Services & Original Links */}
          <div className="lg:col-span-4 min-w-0 space-y-6">
            {(caseStudy.role || caseStudy.timeline || project.status) && (
              <GlassPanel variant="surface" padding="md" rounded="3xl">
                <h4 className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-3.5">
                  {productCopy.factsHeading}
                </h4>
                <dl className="space-y-3">
                  {project.status && (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">{productCopy.statusPrefix}</dt>
                      <dd><ProjectStatusBadge project={project} /></dd>
                    </div>
                  )}
                  {caseStudy.role && (
                    <div>
                      <dt className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">{productCopy.roleLabel}</dt>
                      <dd className="type-meta-category text-[#17181B] dark:text-[#F5F5F7]">{caseStudy.role}</dd>
                    </div>
                  )}
                  {caseStudy.timeline && (
                    <div>
                      <dt className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">{productCopy.timelineLabel}</dt>
                      <dd className="type-meta-category text-[#17181B] dark:text-[#F5F5F7]">{caseStudy.timeline}</dd>
                    </div>
                  )}
                </dl>
              </GlassPanel>
            )}

            <GlassPanel variant="surface" padding="md" rounded="3xl">
              <h4 className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-3.5">
                {copy.categoriesHeading}
              </h4>
              <div className="flex flex-wrap gap-2">
                {projectCategories.map((catKey) => (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => onNavigate('work', undefined, catKey)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full liquid-glass-interactive type-meta-category text-[#0066DD] dark:text-[#64AAFF] flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                  >
                    <span>{getCategoryDisplayLabel(catKey, language)}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            </GlassPanel>

            <GlassPanel variant="surface" padding="md" rounded="3xl">
              <h4 className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-4">
                {copy.relevantServicesHeading}
              </h4>
              <div className="flex flex-wrap gap-y-2 gap-x-2.5 type-meta-category text-[#17181B] dark:text-[#F5F5F7]">
                {servicesProvided.map((srv, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className="text-[#5A5D65] dark:text-[#A1A4AE]"
                      >
                        ·
                      </span>
                    )}
                    <span>{srv}</span>
                  </React.Fragment>
                ))}
              </div>
            </GlassPanel>

            {project.behanceUrl && (
              <GlassPanel
                variant="surface"
                padding="md"
                rounded="3xl"
                className="space-y-4"
              >
                <div className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                  {copy.authoritativeSourceHeading}
                </div>
                <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                  {copy.authoritativeSourceBody}
                </p>
                <a
                  href={project.behanceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="type-button w-full min-h-[44px] py-3 px-5 rounded-full bg-[#0066DD] text-white hover:bg-[#0055B8] dark:bg-[#0A84FF] dark:text-[#101113] dark:hover:bg-[#3399FF] text-xs flex items-center justify-center gap-2 transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                >
                  <span>{copy.openBehanceLabel}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>
              </GlassPanel>
            )}
          </div>
        </div>

        {/* Full-Width Project Image Gallery (When Real Artifacts Exist) */}
        {project.galleryImages && project.galleryImages.length > 0 && (
          <div className="mb-20 sm:mb-24 pt-12 sm:pt-14 border-t border-black/[0.08] dark:border-white/[0.10]">
            <div className="mb-8 sm:mb-10">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2">
                {copy.galleryEyebrow}
              </span>
              <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] tabular-nums">
                {copy.galleryHeading} ({project.galleryImages.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {project.galleryImages.map((imgUrl, idx) => {
                const isFullSpan =
                  idx === 0 && project.galleryImages.length % 2 === 1;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedGalleryImage(imgUrl)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${copy.inspectFrameLabel}: ${project.title} ${
                      idx + 1
                    }`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedGalleryImage(imgUrl);
                      }
                    }}
                    className={`group relative rounded-3xl overflow-hidden border border-black/[0.08] dark:border-white/[0.10] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 bg-white dark:bg-[#1A1B1E] cursor-pointer hover:shadow-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                      isFullSpan ? 'md:col-span-2' : ''
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${project.title} — visual ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className={`w-full ${getGalleryImageFitClass(
                        project,
                        imgUrl
                      )} transition-transform duration-500 ease-out md:group-hover:scale-[1.02] ${
                        isFullSpan
                          ? 'h-64 sm:h-[460px] md:h-[520px]'
                          : 'h-60 sm:h-80 md:h-96'
                      }`}
                      loading="lazy"
                    />
                    <div className="absolute bottom-3.5 right-3.5 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none">
                      <span className="px-3.5 py-1.5 rounded-full liquid-glass-pill type-meta-category text-[#0066DD] dark:text-[#64AAFF]">
                        {copy.inspectFrameLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* GlassModal Fullscreen Viewer */}
        <GlassModal
          isOpen={Boolean(selectedGalleryImage)}
          onClose={() => setSelectedGalleryImage(null)}
          title={project.title}
        >
          {selectedGalleryImage && (
            <img
              src={selectedGalleryImage}
              alt={project.title}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto object-contain mx-auto"
            />
          )}
        </GlassModal>

        {/* Previous / Next / Back to All Projects Navigation */}
        <div className="mb-16 sm:mb-20 pt-12 sm:pt-14 border-t border-black/[0.08] dark:border-white/[0.10]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Previous Project Card */}
            {previousProject && (
              <div
                onClick={() => onNavigate('project', previousProject.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate('project', previousProject.id);
                  }
                }}
                aria-label={`${copy.previousProjectEyebrow}: ${previousProject.title}`}
                className="group p-5 sm:p-7 md:p-8 rounded-3xl bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 transition-all flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors">
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:-translate-x-1" />
                    <span>{copy.previousProjectEyebrow}</span>
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors mb-1">
                    {previousProject.title}
                  </h3>
                  <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] line-clamp-1">
                    {language === 'el' && previousProject.el
                      ? previousProject.el.categoryLabel
                      : previousProject.categoryLabel}{' '}
                    ·{' '}
                    {language === 'el' && previousProject.el
                      ? previousProject.el.subtitle
                      : previousProject.subtitle}
                  </p>
                </div>
              </div>
            )}

            {/* Next Project Card */}
            {nextProject && (
              <div
                onClick={() => onNavigate('project', nextProject.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate('project', nextProject.id);
                  }
                }}
                aria-label={`${copy.nextProjectEyebrow}: ${nextProject.title}`}
                className="group p-5 sm:p-7 md:p-8 rounded-3xl bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 transition-all flex flex-col justify-between gap-4 md:text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <div className="flex items-center md:justify-end justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors">
                    <span>{copy.nextProjectEyebrow}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors mb-1">
                    {nextProject.title}
                  </h3>
                  <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] line-clamp-1">
                    {language === 'el' && nextProject.el
                      ? nextProject.el.categoryLabel
                      : nextProject.categoryLabel}{' '}
                    ·{' '}
                    {language === 'el' && nextProject.el
                      ? nextProject.el.subtitle
                      : nextProject.subtitle}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-center">
            <GlassButton
              variant="glass"
              size="md"
              onClick={() => onNavigate('work')}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>{copy.backToWork}</span>
            </GlassButton>
          </div>
        </div>

        {/* Deterministic Related Projects Section */}
        <div className="pt-12 sm:pt-14 border-t border-black/[0.08] dark:border-white/[0.10]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="min-w-0">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-1.5">
                {copy.relatedEyebrow}
              </span>
              <h3 className="type-h2 text-[#17181B] dark:text-[#F5F5F7]">
                {copy.relatedHeading}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('work')}
              className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline transition-colors cursor-pointer shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] rounded-xs"
            >
              {copy.viewAllWorkLabel}
            </button>
          </div>

          {relatedMatches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {relatedMatches.map((match) => {
                const sharedServicesText = match.sharedServices
                  .slice(0, 2)
                  .join(' · ');
                return (
                  <ProjectCard
                    key={match.project.id}
                    project={match.project}
                    onSelect={(id) => onNavigate('project', id)}
                    onQuickView={(proj) => setQuickViewProject(proj)}
                    relationHint={sharedServicesText || undefined}
                  />
                );
              })}
            </div>
          ) : (
            <GlassPanel
              variant="surface"
              padding="lg"
              rounded="3xl"
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
                {copy.relatedEmptyDescription}
              </p>
              <GlassButton
                variant="primary"
                size="md"
                onClick={() => onNavigate('work')}
              >
                <span>{copy.backToWork}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </GlassPanel>
          )}
        </div>
      </div>

      {/* Quick View Modal on Related Projects */}
      <ProjectQuickViewModal
        project={quickViewProject}
        onClose={() => setQuickViewProject(null)}
        onSelectFullProject={(id) => onNavigate('project', id)}
        onStartSimilarProject={(proj) => {
          if (onStartInquiry) {
            onStartInquiry({
              mode: 'inquiry',
              source: 'portfolio-project',
              referenceProjectId: proj.id,
              preselectedServices: getServicesForProject(proj),
              skipStep1IfPreselected: true,
            });
          } else {
            onNavigate('contact');
          }
        }}
      />
    </div>
  );
};
