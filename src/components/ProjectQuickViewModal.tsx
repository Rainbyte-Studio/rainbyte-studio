import React, { useState, useEffect } from 'react';
import { ProjectStatusBadge } from './ProjectStatusBadge';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  Sparkles,
} from 'lucide-react';
import { Project } from '../types/portfolio';
import { useLanguage } from '../context/LanguageContext';
import { SITE_CONTENT } from '../data/content';
import { GlassModal, GlassButton } from './glass';
import { ProjectMediaArt } from './ProjectMediaArt';
import {
  getCategoryDisplayLabel,
  getGalleryImageFitClass,
  getProjectCategories,
  getProjectCoverFitClass,
  isProjectPublished,
} from '../utils/portfolioExplorer';

interface ProjectQuickViewModalProps {
  project: Project | null;
  onClose: () => void;
  onSelectFullProject: (projectId: string) => void;
  onStartSimilarProject?: (project: Project) => void;
}

export const ProjectQuickViewModal: React.FC<ProjectQuickViewModalProps> = ({
  project,
  onClose,
  onSelectFullProject,
  onStartSimilarProject,
}) => {
  const { language } = useLanguage();
  const workCopy = SITE_CONTENT[language].workPage;
  const detailCopy = SITE_CONTENT[language].projectDetail;

  const [imageError, setImageError] = useState(false);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  useEffect(() => {
    setImageError(false);
    setActiveImage(project?.coverImage || null);
  }, [project]);

  if (!project || !isProjectPublished(project)) {
    return null;
  }

  const localized = language === 'el' && project.el ? project.el : null;
  const categoryLabel = localized
    ? localized.categoryLabel
    : project.categoryLabel;
  const subtitle = localized ? localized.subtitle : project.subtitle;
  const overview = localized ? localized.overview : project.overview;
  const deliverables = localized ? localized.deliverables : project.deliverables;
  const servicesProvided = localized
    ? localized.servicesProvided
    : project.technologies;

  const projectCategories = getProjectCategories(project).map((catKey) =>
    getCategoryDisplayLabel(catKey, language)
  );

  const previewMediaList = [
    ...(project.coverImage ? [project.coverImage] : []),
    ...project.galleryImages.slice(0, 3),
  ];

  const currentMediaUrl = activeImage || project.coverImage;
  const hasRealImage = Boolean(currentMediaUrl && !imageError);
  const isCoverFrame = currentMediaUrl === project.coverImage;
  const mediaFitClass =
    currentMediaUrl && !isCoverFrame
      ? getGalleryImageFitClass(project, currentMediaUrl)
      : getProjectCoverFitClass(project);

  return (
    <GlassModal
      isOpen={Boolean(project)}
      onClose={onClose}
      title={project.title}
      ariaLabel={`${workCopy.quickViewLabel}: ${project.title}`}
      variant="panel"
    >
      <div className="flex flex-col">
        {/* Top Cover Artwork Container */}
        <div className="relative w-full h-56 sm:h-76 md:h-92 bg-[#EFEFF2] dark:bg-[#141518] overflow-hidden border-b border-black/[0.08] dark:border-white/[0.10] shrink-0">
          {hasRealImage ? (
            <img
              src={currentMediaUrl}
              alt={`${project.title} — ${categoryLabel}`}
              onError={() => setImageError(true)}
              referrerPolicy="no-referrer"
              decoding="async"
              className={`w-full h-full ${mediaFitClass}`}
            />
          ) : (
            <ProjectMediaArt
              artKey={project.artKey || ''}
              project={project}
              variant="modal"
              interactive={false}
            />
          )}

          {/* Optional Thumbnail Switcher if project has additional gallery frames */}
          {previewMediaList.length > 1 && hasRealImage && (
            <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 overflow-x-auto py-1.5 px-2 rounded-2xl bg-white/95 dark:bg-[#18191C]/95 border border-black/[0.09] dark:border-white/[0.12] shadow-md w-fit max-w-[calc(100%-1.5rem)]">
              {previewMediaList.map((imgUrl, idx) => {
                const isSelected = currentMediaUrl === imgUrl;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setImageError(false);
                      setActiveImage(imgUrl);
                    }}
                    aria-label={`${project.title} preview ${idx + 1}`}
                    aria-pressed={isSelected}
                    className={`w-12 h-8 sm:w-14 sm:h-9 rounded-lg overflow-hidden border transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                      isSelected
                        ? 'border-[#0066DD] dark:border-[#0A84FF] scale-105 shadow-xs'
                        : 'border-black/10 dark:border-white/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt=""
                      decoding="async"
                      className="w-full h-full object-cover object-center"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Structured Editorial Content Body */}
        <div className="p-5 sm:p-7 md:p-9 space-y-6">
          {/* Unboxed Metadata: Categories · Year · Client */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#5A5D65] dark:text-[#A1A4AE] mb-2.5">
              <span className="type-meta-category text-[#0066DD] dark:text-[#64AAFF]">
                {projectCategories.join(' · ')}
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
              <span className="type-meta">{project.client}</span>
              <span aria-hidden="true" className="type-meta">
                ·
              </span>
              <span className="type-meta">{project.location}</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
              <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7]">
                {project.title}
              </h2>
              <ProjectStatusBadge project={project} />
            </div>

            <p className="type-body text-[#17181B] dark:text-[#F5F5F7] font-medium mb-3">
              {subtitle}
            </p>

            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] max-w-[68ch]">
              {overview}
            </p>
          </div>

          {/* Relevant Services & Deliverables Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-black/[0.08] dark:border-white/[0.10]">
            {/* Relevant Services */}
            {servicesProvided && servicesProvided.length > 0 && (
              <div className="min-w-0">
                <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2.5">
                  {detailCopy.relevantServicesHeading}
                </span>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 type-meta-category text-[#17181B] dark:text-[#F5F5F7]">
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
              </div>
            )}

            {/* Key Deliverables */}
            {deliverables && deliverables.length > 0 && (
              <div className="min-w-0">
                <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2.5">
                  {detailCopy.deliverablesHeading}
                </span>
                <ul className="space-y-1.5">
                  {deliverables.slice(0, 3).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 type-meta text-[#17181B] dark:text-[#F5F5F7]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0066DD] dark:text-[#64AAFF] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Modal Action Footer: View Full Project + Start Similar Project + Behance Link + Optional Live Site */}
          <div className="pt-5 border-t border-black/[0.08] dark:border-white/[0.10] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              <GlassButton
                variant="primary"
                size="md"
                onClick={() => {
                  onClose();
                  onSelectFullProject(project.id);
                }}
                className="w-full sm:w-auto justify-center"
              >
                <span>{workCopy.viewFullProjectLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>

              {onStartSimilarProject && (
                <GlassButton
                  variant="glass"
                  size="md"
                  onClick={() => {
                    onClose();
                    onStartSimilarProject(project);
                  }}
                  className="w-full sm:w-auto justify-center"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
                  <span>
                    {language === 'el'
                      ? 'Ξεκινήστε Παρόμοιο Έργο'
                      : 'Start a Similar Project'}
                  </span>
                </GlassButton>
              )}

              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="type-button w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full liquid-glass-interactive text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>{detailCopy.visitWebsiteLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              )}
            </div>

            {project.behanceUrl && (
              <a
                href={project.behanceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="type-meta-category min-h-[44px] inline-flex items-center gap-1.5 text-[#0066DD] dark:text-[#64AAFF] hover:underline px-2 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] rounded-lg"
              >
                <span>{detailCopy.behanceCaseStudyLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            )}
          </div>
        </div>
      </div>
    </GlassModal>
  );
};
