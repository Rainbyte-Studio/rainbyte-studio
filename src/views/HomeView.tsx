import React, { useState } from 'react';
import { ArrowUpRight, ArrowRight, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import {
  PUBLISHED_PROJECTS,
  SERVICES,
  SERVICES_EL,
} from '../data/projects';
import { SITE_CONTENT } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { Project } from '../types/portfolio';
import { InquiryLaunchContext } from '../types/inquiry';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectQuickViewModal } from '../components/ProjectQuickViewModal';
import { GlassButton, GlassPanel } from '../components/glass';
import { getServicesForProject } from '../utils/serviceMatching';

interface HomeViewProps {
  onNavigate: (view: string, projectId?: string) => void;
  onStartInquiry?: (context: InquiryLaunchContext) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onStartInquiry,
}) => {
  const { language } = useLanguage();
  const copy = SITE_CONTENT[language].home;
  const servicesList = language === 'el' ? SERVICES_EL : SERVICES;

  const featuredProjects = PUBLISHED_PROJECTS.filter((p) => p.featured).slice(
    0,
    5
  );
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const [quickViewProject, setQuickViewProject] = useState<Project | null>(null);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y });
  };

  return (
    <div className="pt-24 sm:pt-28 md:pt-32">
      {/* 1. Editorial Hero Section */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-8 sm:py-12 md:py-16 overflow-hidden"
      >
        {/* Subtle Pointer-Reactive Ambient Illumination (Yillee Blue) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-20 opacity-40 dark:opacity-30 transition-opacity duration-500"
          style={{
            background: `radial-gradient(600px circle at ${pointer.x}% ${pointer.y}%, rgba(0, 102, 221, 0.08), transparent 70%)`,
          }}
        />

        {/* Top Editorial Eyebrow Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 sm:pb-5 border-b border-black/[0.08] dark:border-white/[0.10]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="type-eyebrow text-[#17181B] dark:text-[#F5F5F7]">
              {copy.hero.eyebrow}
            </span>
          </div>
          <div className="hidden sm:block type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
            <span>{copy.hero.locationTag}</span>
          </div>
        </div>

        {/* Hero Split Grid */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center my-auto py-8 sm:py-12 md:py-16">
          {/* Left Column: Expressive Space Grotesk Editorial Statement */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 min-w-0 space-y-6 sm:space-y-7"
          >
            <h1 className="type-display-xl text-[#17181B] dark:text-[#F5F5F7]">
              {copy.hero.headline}
            </h1>

            <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE] max-w-[54ch]">
              {copy.hero.supportingText}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-3.5">
              <GlassButton
                variant="primary"
                size="lg"
                onClick={() => onNavigate('work')}
                className="group w-full min-[420px]:w-auto"
              >
                <span>{copy.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </GlassButton>

              <GlassButton
                variant="glass"
                size="lg"
                onClick={() =>
                  onStartInquiry
                    ? onStartInquiry({
                        mode: 'inquiry',
                        source: 'homepage-cta',
                      })
                    : onNavigate('contact')
                }
                className="w-full min-[420px]:w-auto"
              >
                <span>{copy.hero.secondaryCta}</span>
              </GlassButton>
            </div>
          </motion.div>

          {/* Right Column: Interactive Optical Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 min-w-0"
          >
            <div
              onClick={() => onNavigate('project', 'playlab')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate('project', 'playlab');
                }
              }}
              aria-label={`${copy.hero.featuredLabel}: ${copy.hero.featuredCardTitle}`}
              className="group relative h-[320px] sm:h-[420px] lg:h-[460px] rounded-3xl overflow-hidden border border-black/[0.08] dark:border-white/[0.12] hover:border-[#0066DD]/40 dark:hover:border-[#64AAFF]/45 shadow-2xl cursor-pointer bg-white dark:bg-[#1A1B1E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              <img
                src="/assets/projects/playlab/cover.png"
                alt={`${copy.hero.featuredCardTitle} — Rainbyte Studio`}
                className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Subtle Bottom Contrast Scrim for Overlay Readability */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/40 via-black/10 to-transparent"
              />

              {/* Floating Liquid Glass Caption Bar */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 p-3.5 sm:p-4 rounded-2xl liquid-glass-pill flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#5A5D65] dark:text-[#A1A4AE] mb-0.5">
                    <span className="type-meta-category text-[#0066DD] dark:text-[#64AAFF]">
                      {copy.hero.featuredLabel}
                    </span>
                    <span aria-hidden="true" className="type-meta">·</span>
                    <span className="type-meta">playlab.gr</span>
                  </div>
                  <div className="type-h4 text-[#17181B] dark:text-[#F5F5F7] truncate sm:whitespace-normal">
                    {copy.hero.featuredCardTitle}
                  </div>
                </div>
                <span className="w-9 h-9 rounded-full bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Core Disciplines Strip Below Hero Split */}
        <div className="relative z-10 pt-8 sm:pt-10 border-t border-black/[0.08] dark:border-white/[0.10] grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {copy.disciplinesStrip.map((item, idx) => (
            <div key={idx} className="min-w-0">
              <span className="block type-meta-category text-[#17181B] dark:text-[#F5F5F7] mb-1">
                {item.title}
              </span>
              <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] block">
                {item.subtitle}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Studio Introduction Section */}
      <section className="py-16 sm:py-24 border-t border-black/[0.08] dark:border-white/[0.10] bg-white/60 dark:bg-[#1A1B1E]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            <div className="lg:col-span-5 min-w-0">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-3">
                {copy.intro.eyebrow}
              </span>
              <h2 className="type-h1 text-[#17181B] dark:text-[#F5F5F7]">
                {copy.intro.heading}
              </h2>
            </div>

            <div className="lg:col-span-7 min-w-0 space-y-6">
              <p className="type-body-lg text-[#17181B] dark:text-[#F5F5F7]">
                {copy.intro.body1}
              </p>
              <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
                {copy.intro.body2}
              </p>
              <div className="pt-2">
                <GlassButton
                  variant="glass"
                  size="md"
                  onClick={() => onNavigate('studio')}
                  className="group"
                >
                  <span>{copy.intro.cta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Selected Work Section */}
      <section className="py-16 sm:py-24 border-t border-black/[0.08] dark:border-white/[0.10] max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-12 sm:mb-14">
          <div className="max-w-3xl min-w-0">
            <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2.5">
              {copy.selectedWork.eyebrow}
            </span>
            <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-4">
              {copy.selectedWork.heading}
            </h2>
            <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE]">
              {copy.selectedWork.description}
            </p>
          </div>
          <GlassButton
            variant="glass"
            size="md"
            onClick={() => onNavigate('work')}
            className="group self-start lg:self-auto shrink-0"
          >
            <span>
              {copy.selectedWork.viewAllCta} ({PUBLISHED_PROJECTS.length})
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </GlassButton>
        </div>

        {/* Asymmetric Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <ProjectCard
            project={featuredProjects[0]}
            onSelect={(id) => onNavigate('project', id)}
            onQuickView={(proj) => setQuickViewProject(proj)}
            layout="wide"
            priority={true}
          />
          {featuredProjects.slice(1, 3).map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              onSelect={(id) => onNavigate('project', id)}
              onQuickView={(proj) => setQuickViewProject(proj)}
            />
          ))}
          {featuredProjects.slice(3, 5).map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              onSelect={(id) => onNavigate('project', id)}
              onQuickView={(proj) => setQuickViewProject(proj)}
            />
          ))}
        </div>
      </section>

      {/* 4. Capabilities / Services Overview Section */}
      <section className="py-16 sm:py-24 border-t border-black/[0.08] dark:border-white/[0.10] bg-white/60 dark:bg-[#1A1B1E]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-12 sm:mb-16">
            <div className="max-w-3xl min-w-0">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2.5">
                {copy.capabilities.eyebrow}
              </span>
              <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-4">
                {copy.capabilities.heading}
              </h2>
              <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE]">
                {copy.capabilities.intro}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto shrink-0">
              <GlassButton
                variant="primary"
                size="md"
                onClick={() =>
                  onStartInquiry
                    ? onStartInquiry({
                        mode: 'finder',
                        source: 'homepage-cta',
                      })
                    : onNavigate('services')
                }
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'el'
                    ? 'Βρείτε την Κατάλληλη Υπηρεσία'
                    : 'Find the Right Service'}
                </span>
              </GlassButton>
              <GlassButton
                variant="glass"
                size="md"
                onClick={() => onNavigate('services')}
              >
                <span>{copy.capabilities.exploreAllCta}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>

          {/* Clean Editorial Rows Separated by Hairline Dividers (Includes Games & Interactive Experiences) */}
          <div className="divide-y divide-black/[0.08] dark:divide-white/[0.10] border-y border-black/[0.08] dark:border-white/[0.10]">
            {servicesList.map((srv) => {
              const isGamesInteractive = srv.id === 'games-interactive';
              const displayDescription = isGamesInteractive
                ? copy.capabilities.gamesSpotlightDescription
                : srv.description;

              return (
                <div
                  key={srv.id}
                  onClick={() => onNavigate('services')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate('services');
                    }
                  }}
                  className="group py-8 sm:py-10 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start hover:bg-[#0066DD]/[0.025] dark:hover:bg-[#0A84FF]/[0.04] transition-colors px-2 sm:px-4 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                >
                  <div className="lg:col-span-1 type-meta text-[#5A5D65] dark:text-[#A1A4AE] lg:pt-1.5">
                    {srv.number}.
                  </div>
                  <div className="lg:col-span-4 min-w-0">
                    <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors mb-1.5">
                      {srv.title}
                    </h3>
                    <p className="type-body-sm text-[#17181B] dark:text-[#F5F5F7] opacity-85">
                      {srv.headline}
                    </p>
                  </div>
                  <div className="lg:col-span-5 min-w-0">
                    <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] mb-4 max-w-[60ch]">
                      {displayDescription}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 type-meta-category text-[#17181B] dark:text-[#F5F5F7]">
                      {srv.capabilities.slice(0, 4).map((item, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && <span className="text-[#5A5D65] dark:text-[#A1A4AE]">·</span>}
                          <span>{item}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  <div className="lg:col-span-2 flex lg:justify-end items-center pt-1 lg:pt-1.5">
                    <span className="inline-flex items-center gap-1.5 type-meta-category text-[#0066DD] dark:text-[#64AAFF] group-hover:underline">
                      <span>{copy.capabilities.learnMoreLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Creative Philosophy Section ("Good design is more than what you see." + "Beyond the expected.") */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 min-w-0 space-y-8">
            <div>
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-3">
                {copy.philosophy.eyebrow}
              </span>
              <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-5">
                {copy.philosophy.heading}
              </h2>
              <p className="type-body-lg text-[#17181B] dark:text-[#F5F5F7] mb-4">
                {copy.philosophy.body1}
              </p>
              <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
                {copy.philosophy.body2}
              </p>
            </div>

            {/* Interactive Philosophy Callout: "Beyond the expected." */}
            <div className="pt-8 border-t border-black/[0.08] dark:border-white/[0.10]">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2.5">
                {copy.philosophy.beyondExpectedEyebrow}
              </span>
              <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-3">
                {copy.philosophy.beyondExpectedHeading}
              </h3>
              <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] mb-6">
                {copy.philosophy.beyondExpectedText}
              </p>
              <GlassButton
                variant="glass"
                size="md"
                onClick={() => onNavigate('studio')}
              >
                <span>{copy.philosophy.studioLinkCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>

          {/* Concise Homepage Philosophy Pillars */}
          <div className="lg:col-span-7 min-w-0 grid grid-cols-1 gap-6">
            {copy.philosophy.pillars.map((pillar) => (
              <GlassPanel
                key={pillar.number}
                variant="surface"
                padding="md"
                rounded="2xl"
              >
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="type-meta text-[#0066DD] dark:text-[#64AAFF] font-semibold shrink-0">
                    {pillar.number}.
                  </span>
                  <h3 className="type-h4 text-[#17181B] dark:text-[#F5F5F7]">
                    {pillar.title}
                  </h3>
                </div>
                <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                  {pillar.description}
                </p>
              </GlassPanel>
            ))}
          </div>
        </div>
      </section>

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
