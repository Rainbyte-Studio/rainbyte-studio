import React from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ArrowRight,
  LifeBuoy,
  Compass,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CONTACT_EMAILS,
  PUBLISHED_PROJECTS,
  SERVICES,
  SERVICES_EL,
} from '../data/projects';
import { SITE_CONTENT } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { GlassButton, GlassPanel } from '../components/glass';
import { ServiceFinder } from '../components/ServiceFinder';
import {
  InquiryLaunchContext,
  InquiryServiceSelectionId,
} from '../types/inquiry';

interface ServicesViewProps {
  onNavigate: (view: string, projectId?: string) => void;
  onStartInquiry?: (context: InquiryLaunchContext) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  onNavigate,
  onStartInquiry,
}) => {
  const { language } = useLanguage();
  const copy = SITE_CONTENT[language].servicesPage;
  const servicesList = language === 'el' ? SERVICES_EL : SERVICES;

  const scrollToServiceFinder = () => {
    const el = document.getElementById('interactive-service-finder');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleServiceCtaClick = (serviceId: string) => {
    if (onStartInquiry) {
      onStartInquiry({
        mode: 'inquiry',
        source: 'services-card',
        preselectedServices: [serviceId as InquiryServiceSelectionId],
        skipStep1IfPreselected: true,
      });
    } else {
      onNavigate('contact');
    }
  };

  const handleFinderStartInquiry = (context: InquiryLaunchContext) => {
    if (onStartInquiry) {
      onStartInquiry(context);
    } else {
      onNavigate('contact');
    }
  };

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-12 max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl mb-12 sm:mb-16 pb-8 sm:pb-10 border-b border-black/[0.08] dark:border-white/[0.10] min-w-0"
      >
        <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-3">
          {copy.header.eyebrow}
        </span>
        <h1 className="type-display-lg text-[#17181B] dark:text-[#F5F5F7] mb-5 sm:mb-6">
          {copy.header.heading}
        </h1>
        <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE] max-w-[62ch] mb-7">
          {copy.header.intro}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <GlassButton
            type="button"
            variant="primary"
            size="md"
            onClick={scrollToServiceFinder}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>
              {language === 'el'
                ? 'Βρείτε την Κατάλληλη Υπηρεσία'
                : 'Find the Right Service'}
            </span>
          </GlassButton>

          <GlassButton
            type="button"
            variant="glass"
            size="md"
            onClick={() =>
              onStartInquiry
                ? onStartInquiry({
                    mode: 'inquiry',
                    source: 'services-page',
                  })
                : onNavigate('contact')
            }
          >
            <span>
              {language === 'el' ? 'Ξεκινήστε ένα Έργο' : 'Start a Project'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </GlassButton>
        </div>
      </motion.div>

      {/* Embedded Interactive Service Finder Section */}
      <section
        id="interactive-service-finder"
        className="scroll-mt-28 mb-16 sm:mb-24"
      >
        <ServiceFinder
          onStartInquiry={handleFinderStartInquiry}
          onViewProject={(projectId) => onNavigate('project', projectId)}
        />
      </section>

      {/* 6 Core Service Pillars — Editorial Hairline Architecture */}
      <div className="divide-y divide-black/[0.08] dark:divide-white/[0.10] border-b border-black/[0.08] dark:border-white/[0.10] mb-16 sm:mb-24">
        {servicesList.map((srv) => (
          <section
            key={srv.id}
            id={srv.id}
            className="scroll-mt-28 py-12 sm:py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start"
          >
            {/* Left Column: Index, Title, Headline, Intro, Ideal For & CTA */}
            <div className="lg:col-span-5 min-w-0 space-y-5">
              <span className="type-meta text-[#0066DD] dark:text-[#64AAFF] font-semibold block">
                {srv.number}.
              </span>
              <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7]">
                {srv.title}
              </h2>
              <p className="type-h4 text-[#17181B] dark:text-[#F5F5F7]">
                {srv.headline}
              </p>
              <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] max-w-[54ch]">
                {srv.description}
              </p>

              <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
                <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-1.5">
                  {copy.labels.idealFor}
                </span>
                <p className="type-body-sm text-[#17181B] dark:text-[#F5F5F7]">
                  {srv.idealFor}
                </p>
              </div>

              <div className="pt-2 space-y-3">
                <GlassButton
                  variant="glass"
                  size="md"
                  onClick={() => handleServiceCtaClick(srv.id)}
                  className="group"
                >
                  <span>{srv.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </GlassButton>

                {srv.id === 'hosting-maintenance-support' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <LifeBuoy className="w-4 h-4 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
                    <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
                      {copy.labels.supportEmailLabel}:
                    </span>
                    <a
                      href={`mailto:${CONTACT_EMAILS.support}`}
                      className="font-mono text-xs text-[#0066DD] dark:text-[#64AAFF] hover:underline font-medium"
                    >
                      {CONTACT_EMAILS.support}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Capabilities, Client Value & Verified Project Links */}
            <div className="lg:col-span-7 min-w-0 space-y-8">
              {/* Key Capabilities */}
              <div>
                <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-4">
                  {copy.labels.keyCapabilities}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                  {srv.capabilities.map((cap, cIdx) => (
                    <div
                      key={cIdx}
                      className="flex items-start gap-3 py-2 border-b border-black/[0.06] dark:border-white/[0.08] min-w-0"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#0066DD] dark:text-[#64AAFF] shrink-0 mt-0.5" />
                      <span className="type-meta-category text-[#17181B] dark:text-[#F5F5F7] break-words">
                        {cap}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Client Value Explanation */}
              <GlassPanel variant="surface" padding="md" rounded="2xl">
                <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2">
                  {copy.labels.clientValue}
                </span>
                <p className="type-body-sm text-[#17181B] dark:text-[#F5F5F7]">
                  {srv.clientValue}
                </p>
                {srv.capabilityNote && (
                  <p className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
                    {srv.capabilityNote}
                  </p>
                )}
              </GlassPanel>

              {/* Verified Related Portfolio Projects */}
              {srv.relatedProjects &&
                srv.relatedProjects.filter((rel) =>
                  PUBLISHED_PROJECTS.some((p) => p.id === rel.id)
                ).length > 0 && (
                  <div>
                    <span className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-3">
                      {copy.labels.relatedWork}
                    </span>
                    <div className="flex flex-wrap gap-2.5 sm:gap-3">
                      {srv.relatedProjects
                        .filter((rel) =>
                          PUBLISHED_PROJECTS.some((p) => p.id === rel.id)
                        )
                        .map((rel) => (
                          <button
                            key={rel.id}
                            type="button"
                            onClick={() => onNavigate('project', rel.id)}
                            className="group max-w-full inline-flex flex-wrap items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-2xl sm:rounded-full liquid-glass-interactive type-meta-category text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                          >
                            <span className="group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors">
                              {rel.title}
                            </span>
                            <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
                              · {rel.categoryLabel}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#0066DD] dark:text-[#64AAFF] shrink-0 transition-transform group-hover:translate-x-0.5" />
                          </button>
                        ))}
                    </div>
                  </div>
                )}
            </div>
          </section>
        ))}
      </div>

      {/* Engagement Models Section */}
      <div>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-3xl min-w-0">
            <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2.5">
              {copy.engagementModels.eyebrow}
            </span>
            <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-3">
              {copy.engagementModels.heading}
            </h2>
            <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
              {copy.engagementModels.intro}
            </p>
          </div>
          <GlassButton
            variant="glass"
            size="md"
            onClick={() => onNavigate('studio')}
            className="group self-start lg:self-auto shrink-0"
          >
            <span>{copy.engagementModels.studioProcessLinkLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {copy.engagementModels.models.map((model) => (
            <GlassPanel
              key={model.number}
              variant="surface"
              padding="md"
              rounded="3xl"
              className="flex flex-col justify-between"
            >
              <div>
                <span className="type-meta text-[#0066DD] dark:text-[#64AAFF] font-semibold block mb-4">
                  {model.number}.
                </span>
                <h3 className="type-h4 text-[#17181B] dark:text-[#F5F5F7] mb-2.5">
                  {model.title}
                </h3>
                <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                  {model.description}
                </p>
              </div>
            </GlassPanel>
          ))}
        </div>
      </div>
    </div>
  );
};
