import React, { useState } from 'react';
import { ProjectStatusBadge } from './ProjectStatusBadge';
import { ArrowUpRight, Eye } from 'lucide-react';
import { Project } from '../types/portfolio';
import { useLanguage } from '../context/LanguageContext';
import { SITE_CONTENT } from '../data/content';
import { ProjectMediaArt } from './ProjectMediaArt';
import { getProjectCoverFitClass } from '../utils/portfolioExplorer';

interface ProjectCardProps {
  project: Project;
  onSelect: (projectId: string) => void;
  onQuickView?: (project: Project) => void;
  layout?: 'hero' | 'wide' | 'compact' | 'standard' | 'tall';
  priority?: boolean;
  relationHint?: string;
  className?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelect,
  onQuickView,
  layout = 'standard',
  priority = false,
  relationHint,
  className = '',
}) => {
  const isHero = layout === 'hero';
  const isWide = layout === 'wide';
  const { language } = useLanguage();
  const workCopy = SITE_CONTENT[language].workPage;
  const [imageError, setImageError] = useState(false);

  const hasRealImage = Boolean(project.coverImage && !imageError);

  const categoryLabel =
    language === 'el' && project.el
      ? project.el.categoryLabel
      : project.categoryLabel;
  const subtitle =
    language === 'el' && project.el ? project.el.subtitle : project.subtitle;
  const deliverables =
    language === 'el' && project.el
      ? project.el.deliverables
      : project.deliverables;

  // Determine image container height based on editorial layout proportion
  const mediaHeightClass = isHero
    ? 'h-64 sm:h-96 md:h-[440px]'
    : isWide
    ? 'h-60 sm:h-80 md:h-[380px]'
    : 'h-56 sm:h-72 md:h-[340px]';

  const coverFitClass = getProjectCoverFitClass(project);

  const handleCardClick = () => {
    onSelect(project.id);
  };

  const handleQuickViewClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(project);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className={`group relative min-w-0 flex flex-col justify-between bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] rounded-3xl overflow-hidden transition-all duration-200 hover:border-[#0066DD]/40 dark:hover:border-[#64AAFF]/45 hover:shadow-xl dark:hover:shadow-2xl active:scale-[0.995] cursor-pointer focus-within:ring-2 focus-within:ring-[#0066DD] dark:focus-within:ring-[#64AAFF] ${
        isWide && !className ? 'md:col-span-2' : ''
      } ${className}`}
    >
      {/* Project Cover Artwork Container */}
      <div
        className={`relative w-full overflow-hidden bg-[#EFEFF2] dark:bg-[#141518] ${mediaHeightClass}`}
      >
        {hasRealImage ? (
          <img
            src={project.coverImage}
            alt={`${project.title} — ${categoryLabel}`}
            onError={() => setImageError(true)}
            referrerPolicy="no-referrer"
            decoding="async"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            className={`w-full h-full ${coverFitClass} transition-transform duration-500 ease-out md:group-hover:scale-[1.03]`}
          />
        ) : (
          <ProjectMediaArt
            artKey={project.artKey || ''}
            project={project}
            variant="card"
            interactive={false}
          />
        )}

        {/* Top-Right Hover Action Cluster on Desktop */}
        <div className="hidden md:flex items-center gap-2 absolute top-3.5 right-3.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transform translate-y-1 group-hover:translate-y-0 group-focus-within:translate-y-0 transition-all duration-200">
          {onQuickView && (
            <button
              type="button"
              onClick={handleQuickViewClick}
              aria-label={`${workCopy.quickViewLabel}: ${project.title}`}
              className="min-h-[38px] px-3.5 py-2 rounded-full liquid-glass-pill type-meta-category text-[#17181B] dark:text-[#F5F5F7] hover:text-[#0066DD] dark:hover:text-[#64AAFF] flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>{workCopy.quickViewLabel}</span>
            </button>
          )}
          <div
            aria-hidden="true"
            className="w-9 h-9 rounded-full liquid-glass-pill flex items-center justify-center text-[#0066DD] dark:text-[#64AAFF] shadow-sm pointer-events-none"
          >
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Clear Editorial Reading Surface Below Artwork */}
      <div className="p-5 sm:p-7 md:p-8 flex flex-col justify-between flex-1 min-w-0">
        <div className="min-w-0">
          {/* Clean Unboxed Metadata: Category · Year · Client */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#5A5D65] dark:text-[#A1A4AE] mb-2.5">
            <span className="type-meta-category text-[#17181B] dark:text-[#F5F5F7]">
              {categoryLabel}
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
          </div>

          {/* Project Title: Space Grotesk Medium (.type-h3) */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-2">
            <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(project.id);
                }}
                aria-label={`${workCopy.viewProjectLabel}: ${project.title}`}
                className="text-left cursor-pointer focus-visible:outline-none"
              >
                {project.title}
              </button>
            </h3>
            <ProjectStatusBadge project={project} />
          </div>

          {/* Subtitle / Overview: Manrope Regular (.type-body-sm) */}
          <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] line-clamp-2 max-w-[64ch]">
            {subtitle}
          </p>

          {/* Optional Explainable Relation Hint (Used in Related Projects) */}
          {relationHint && (
            <p className="type-meta text-[#0066DD] dark:text-[#64AAFF] mt-2.5 truncate">
              {relationHint}
            </p>
          )}
        </div>

        {/* Bottom Deliverables, Mobile/Keyboard Quick View & View Project Action */}
        <div className="mt-6 pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 type-meta text-[#5A5D65] dark:text-[#A1A4AE] min-w-0">
          <span className="truncate min-w-0 flex-1">
            {deliverables.slice(0, 2).join(' / ')}
          </span>

          <div className="flex items-center gap-3 shrink-0">
            {onQuickView && (
              <button
                type="button"
                onClick={handleQuickViewClick}
                aria-label={`${workCopy.quickViewLabel}: ${project.title}`}
                className="md:hidden min-h-[44px] px-3 py-1.5 -my-1.5 rounded-full liquid-glass type-meta-category text-[#17181B] dark:text-[#F5F5F7] active:scale-95 flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <Eye className="w-3.5 h-3.5 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
                <span>{workCopy.quickViewLabel}</span>
              </button>
            )}

            <span className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] group-hover:underline inline-flex items-center gap-1 shrink-0">
              <span>{workCopy.viewProjectLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};
