import React, { useState, useMemo, useRef } from 'react';
import { Search, ExternalLink, X, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Project, ProjectCategory } from '../types/portfolio';
import { InquiryLaunchContext } from '../types/inquiry';
import { PUBLISHED_PROJECTS, BEHANCE_PROFILE_URL } from '../data/projects';
import { SITE_CONTENT } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectQuickViewModal } from '../components/ProjectQuickViewModal';
import { GlassButton, GlassPanel } from '../components/glass';
import {
  filterAndSearchProjects,
  getCategoryCount,
  getEditorialGridItemLayout,
} from '../utils/portfolioExplorer';
import { getServicesForProject } from '../utils/serviceMatching';

interface WorkViewProps {
  onNavigate: (
    view: string,
    projectId?: string,
    filter?: ProjectCategory
  ) => void;
  onStartInquiry?: (context: InquiryLaunchContext) => void;
  initialFilter?: ProjectCategory;
  selectedCategory?: ProjectCategory;
  onCategoryChange?: (category: ProjectCategory) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export const WorkView: React.FC<WorkViewProps> = ({
  onNavigate,
  onStartInquiry,
  initialFilter = 'all',
  selectedCategory: controlledCategory,
  onCategoryChange,
  searchQuery: controlledSearch,
  onSearchChange,
}) => {
  const { language } = useLanguage();
  const copy = SITE_CONTENT[language].workPage;
  const shouldReduceMotion = useReducedMotion();

  const [internalCategory, setInternalCategory] =
    useState<ProjectCategory>(initialFilter);
  const [internalSearch, setInternalSearch] = useState('');
  const [quickViewProject, setQuickViewProject] = useState<Project | null>(null);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeCategory = controlledCategory ?? internalCategory;
  const activeSearch = controlledSearch ?? internalSearch;

  const handleCategorySelect = (category: ProjectCategory) => {
    if (onCategoryChange) {
      onCategoryChange(category);
    } else {
      setInternalCategory(category);
    }
  };

  const handleSearchUpdate = (query: string) => {
    if (onSearchChange) {
      onSearchChange(query);
    } else {
      setInternalSearch(query);
    }
  };

  const handleResetAll = () => {
    handleCategorySelect('all');
    handleSearchUpdate('');
  };

  const filterTabs: { id: ProjectCategory; label: string; count: number }[] =
    useMemo(
      () => ([
        {
          id: 'all',
          label: copy.filters.all,
          count: getCategoryCount(PUBLISHED_PROJECTS, 'all'),
        },
        {
          id: 'web',
          label: copy.filters.web,
          count: getCategoryCount(PUBLISHED_PROJECTS, 'web'),
        },
        {
          id: 'branding',
          label: copy.filters.branding,
          count: getCategoryCount(PUBLISHED_PROJECTS, 'branding'),
        },
        {
          id: 'applications',
          label: copy.filters.applications,
          count: getCategoryCount(PUBLISHED_PROJECTS, 'applications'),
        },
        {
          id: 'interactive',
          label: copy.filters.interactive,
          count: getCategoryCount(PUBLISHED_PROJECTS, 'interactive'),
        },
      ] as { id: ProjectCategory; label: string; count: number }[]).filter(
        (tab) => tab.id === 'all' || tab.count > 0
      ),
      [copy.filters]
    );

  const filteredProjects = useMemo(
    () =>
      filterAndSearchProjects(
        PUBLISHED_PROJECTS,
        activeCategory,
        activeSearch
      ),
    [activeCategory, activeSearch]
  );

  const isFiltered =
    activeCategory !== 'all' || activeSearch.trim().length > 0;

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const count = filterTabs.length;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      handleCategorySelect(filterTabs[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-12 max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
      {/* Editorial Portfolio Explorer Header */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12 pb-8 border-b border-black/[0.08] dark:border-white/[0.10]"
      >
        <div className="max-w-3xl min-w-0">
          <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2.5 tabular-nums">
            {copy.eyebrow} · {PUBLISHED_PROJECTS.length}
          </span>
          <h1 className="type-display-lg text-[#17181B] dark:text-[#F5F5F7] mb-4">
            {copy.heading}
          </h1>
          <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE]">
            {copy.description}
          </p>
        </div>

        {/* Behance Official Archive Link */}
        <a
          href={BEHANCE_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline transition-colors py-2 border-b border-[#0066DD]/25 dark:border-[#64AAFF]/30 hover:border-[#0066DD] dark:hover:border-[#64AAFF] w-fit shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] rounded-xs"
        >
          <span>{copy.behanceArchiveLabel}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      </motion.div>

      {/* Liquid Glass Filter Bar & Instant Search Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 min-w-0">
        {/* Interactive Segmented Filter Tabs */}
        <div
          role="tablist"
          aria-label={
            language === 'el'
              ? 'Φιλτράρισμα έργων ανά κατηγορία'
              : 'Filter portfolio by category'
          }
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl md:rounded-full liquid-glass w-full md:w-fit max-w-full min-w-0"
        >
          {filterTabs.map((tab, idx) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                id={`portfolio-tab-${tab.id}`}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls="portfolio-explorer-tabpanel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => handleCategorySelect(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`type-nav min-h-[44px] max-w-full px-3.5 sm:px-4 py-2 rounded-xl md:rounded-full transition-all duration-200 whitespace-normal sm:whitespace-nowrap text-left cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                  isActive
                    ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold shadow-xs'
                    : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <span className="min-w-0 break-words">{tab.label}</span>
                <span
                  className={`type-meta tabular-nums shrink-0 ${
                    isActive ? 'opacity-90' : 'opacity-75'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Instant Portfolio Search Input */}
        <div className="relative w-full xl:w-80 shrink-0 min-w-0">
          <Search className="w-4 h-4 text-[#5A5D65] dark:text-[#A1A4AE] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label={copy.searchPlaceholder}
            placeholder={copy.searchPlaceholder}
            value={activeSearch}
            onChange={(e) => handleSearchUpdate(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && activeSearch) {
                e.preventDefault();
                handleSearchUpdate('');
              }
            }}
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-full liquid-glass type-meta text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65] dark:placeholder:text-[#A1A4AE] focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all"
          />
          {activeSearch && (
            <button
              type="button"
              aria-label={copy.clearSearchLabel}
              onClick={() => handleSearchUpdate('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Filter Status & Screen-Reader Announcement Bar */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-10 min-h-[28px]"
      >
        <p className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] tabular-nums">
          {copy.showingCountPrefix}{' '}
          <span className="font-semibold text-[#17181B] dark:text-[#F5F5F7]">
            {filteredProjects.length}
          </span>{' '}
          {copy.showingCountOf} {PUBLISHED_PROJECTS.length}{' '}
          {copy.showingCountSuffix}
        </p>

        {isFiltered && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 min-h-[36px] type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] rounded-xs"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.activeFilterResetLabel}</span>
          </button>
        )}
      </div>

      {/* Asymmetric Responsive Editorial Project Grid */}
      <div
        id="portfolio-explorer-tabpanel"
        role="tabpanel"
        aria-labelledby={`portfolio-tab-${activeCategory}`}
      >
        <h2 className="sr-only">{language === 'el' ? 'Έργα' : 'Projects'}</h2>
        {filteredProjects.length > 0 ? (
          <motion.div
            layout={!shouldReduceMotion}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => {
                const { spanClass, layout } = getEditorialGridItemLayout(
                  idx,
                  filteredProjects.length
                );
                return (
                  <motion.div
                    key={project.id}
                    layout={!shouldReduceMotion}
                    initial={
                      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.98 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`flex flex-col min-w-0 ${spanClass}`}
                  >
                    <ProjectCard
                      project={project}
                      onSelect={(id) => onNavigate('project', id)}
                      onQuickView={(proj) => setQuickViewProject(proj)}
                      layout={layout}
                      priority={idx === 0}
                      className="flex-1"
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <GlassPanel
            variant="surface"
            padding="lg"
            rounded="3xl"
            className="text-center my-8"
          >
            <p className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-2">
              {copy.emptyStateTitle}
            </p>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] mb-6 mx-auto max-w-md">
              {copy.emptyStateDescription}
            </p>
            <GlassButton variant="primary" size="md" onClick={handleResetAll}>
              {copy.resetFiltersLabel}
            </GlassButton>
          </GlassPanel>
        )}
      </div>

      {/* Portfolio Verification Attribution */}
      <div className="mt-16 sm:mt-20 p-5 sm:p-8 rounded-3xl bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="type-meta-category text-[#17181B] dark:text-[#F5F5F7] block mb-1">
            {copy.attributionTitle}
          </span>
          <span className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] block">
            {copy.attributionBody}
          </span>
        </div>
        <a
          href={BEHANCE_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 min-h-[44px] px-4 py-2.5 rounded-full liquid-glass-interactive type-button text-xs text-[#0066DD] dark:text-[#64AAFF] flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
        >
          <span>{copy.behanceArchiveLabel}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      </div>

      {/* Liquid Glass Quick View Modal */}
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
