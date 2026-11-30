import React, { useState, useEffect } from 'react';
import {
  Mail,
  MapPin,
  Clock,
  ExternalLink,
  LifeBuoy,
  Compass,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BEHANCE_PROFILE_URL, CONTACT_EMAILS } from '../data/projects';
import { SITE_CONTENT } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { GlassPanel } from '../components/glass';
import { InquiryLaunchContext } from '../types/inquiry';
import { ProjectInquiryWizard } from '../components/ProjectInquiryWizard';
import { ServiceFinder } from '../components/ServiceFinder';

interface ContactViewProps {
  launchContext?: InquiryLaunchContext | null;
  onUpdateLaunchContext?: (context: InquiryLaunchContext) => void;
  onNavigate?: (view: string, projectId?: string) => void;
}

export const ContactView: React.FC<ContactViewProps> = ({
  launchContext,
  onUpdateLaunchContext,
  onNavigate,
}) => {
  const { language } = useLanguage();
  const copy = SITE_CONTENT[language].contactPage;

  const [activeMode, setActiveMode] = useState<'inquiry' | 'finder'>(
    launchContext?.mode === 'finder' ? 'finder' : 'inquiry'
  );

  useEffect(() => {
    if (launchContext?.mode) {
      setActiveMode(launchContext.mode);
    }
  }, [launchContext]);

  // Live Athens Time Clock
  const [athensTime, setAthensTime] = useState('');
  useEffect(() => {
    const updateTime = () => {
      try {
        const timeStr = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Athens',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setAthensTime(timeStr);
      } catch {
        setAthensTime('14:45 EET');
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleFinderHandoff = (context: InquiryLaunchContext) => {
    if (onUpdateLaunchContext) {
      onUpdateLaunchContext(context);
    }
    setActiveMode('inquiry');
    const el = document.getElementById('contact-form-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-20 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl mb-10 sm:mb-12 pb-8 sm:pb-10 border-b border-black/[0.08] dark:border-white/[0.10] min-w-0"
      >
        <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-4">
          {copy.eyebrow}
        </span>
        <h1 className="type-display-lg text-[#17181B] dark:text-[#F5F5F7] mb-5 sm:mb-6 text-balance">
          {copy.heading}
        </h1>
        <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE] mb-6">
          {copy.description}
        </p>

        {/* Segmented Mode Switcher: Smart Project Inquiry vs Interactive Service Finder */}
        <div
          role="tablist"
          aria-label={
            language === 'el'
              ? 'Επιλογή τρόπου έναρξης έργου'
              : 'Choose how to start your project'
          }
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl sm:rounded-full liquid-glass"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'inquiry'}
            onClick={() => setActiveMode('inquiry')}
            className={`type-nav min-h-[42px] px-4 sm:px-5 py-2 rounded-xl sm:rounded-full transition-all flex items-center gap-2 cursor-pointer ${
              activeMode === 'inquiry'
                ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold shadow-xs'
                : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {language === 'el'
                ? 'Έξυπνη Φόρμα Έργου'
                : 'Smart Project Inquiry'}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'finder'}
            onClick={() => setActiveMode('finder')}
            className={`type-nav min-h-[42px] px-4 sm:px-5 py-2 rounded-xl sm:rounded-full transition-all flex items-center gap-2 cursor-pointer ${
              activeMode === 'finder'
                ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold shadow-xs'
                : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>
              {language === 'el'
                ? 'Βρείτε την Κατάλληλη Υπηρεσία'
                : 'Find the Right Service'}
            </span>
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Column: Smart Project Inquiry Wizard or Interactive Service Finder */}
        <div
          id="contact-form-section"
          className="lg:col-span-7 xl:col-span-8 min-w-0 scroll-mt-28"
        >
          {activeMode === 'finder' ? (
            <ServiceFinder
              initialAnswers={launchContext?.serviceFinderAnswers}
              onStartInquiry={handleFinderHandoff}
              onViewProject={
                onNavigate ? (id) => onNavigate('project', id) : undefined
              }
            />
          ) : (
            <ProjectInquiryWizard
              launchContext={launchContext}
              onSwitchToFinder={() => setActiveMode('finder')}
            />
          )}
        </div>

        {/* Right Column: Direct Channels & Studio Presence */}
        <div
          id="contact-channels-section"
          className="lg:col-span-5 xl:col-span-4 min-w-0 space-y-6 scroll-mt-28"
        >
          {/* General Inquiries & New Projects */}
          <GlassPanel
            variant="surface"
            padding="md"
            rounded="3xl"
            className="space-y-4"
          >
            <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block">
              {copy.sidebar.emailEyebrow}
            </span>
            <div className="flex items-center gap-3 min-w-0">
              <Mail className="w-5 h-5 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
              <a
                href={`mailto:${CONTACT_EMAILS.general}`}
                className="font-mono text-sm sm:text-base text-[#0066DD] dark:text-[#64AAFF] hover:underline break-all font-medium"
              >
                {CONTACT_EMAILS.general}
              </a>
            </div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
              {copy.sidebar.emailBody}
            </p>
          </GlassPanel>

          {/* Customer & Technical Support */}
          <GlassPanel
            variant="surface"
            padding="md"
            rounded="3xl"
            className="space-y-4"
          >
            <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block">
              {copy.sidebar.supportEyebrow}
            </span>
            <div className="flex items-center gap-3 min-w-0">
              <LifeBuoy className="w-5 h-5 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
              <a
                href={`mailto:${CONTACT_EMAILS.support}`}
                className="font-mono text-sm sm:text-base text-[#0066DD] dark:text-[#64AAFF] hover:underline break-all font-medium"
              >
                {CONTACT_EMAILS.support}
              </a>
            </div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
              {copy.sidebar.supportBody}
            </p>
          </GlassPanel>

          <GlassPanel
            variant="surface"
            padding="md"
            rounded="3xl"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                {copy.sidebar.locationEyebrow}
              </span>
              <div className="flex items-center gap-2 font-mono text-xs text-[#17181B] dark:text-[#F5F5F7] font-tabular">
                <Clock className="w-3.5 h-3.5 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
                <span>{athensTime || copy.sidebar.athensTimeFallback}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#0066DD] dark:text-[#64AAFF] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h4 className="type-h4 text-[#17181B] dark:text-[#F5F5F7]">
                  {copy.sidebar.locationTitle}
                </h4>
                <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] block mt-0.5">
                  {copy.sidebar.locationTimezone}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
              {copy.sidebar.locationBody}
            </div>
          </GlassPanel>

          <GlassPanel
            variant="surface"
            padding="md"
            rounded="3xl"
            className="space-y-4"
          >
            <div>
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-1.5">
                {copy.sidebar.channelsEyebrow}
              </span>
              <h4 className="type-h4 text-[#17181B] dark:text-[#F5F5F7]">
                {copy.sidebar.channelsTitle}
              </h4>
            </div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
              {copy.sidebar.channelsBody}
            </p>
            <div className="space-y-2.5 pt-3 border-t border-black/[0.08] dark:border-white/[0.10] type-meta">
              <div>
                <a
                  href={BEHANCE_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline break-all"
                >
                  <span>Behance: behance.net/nkalogerogiannis</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
              <div>
                <a
                  href="https://www.linkedin.com/company/rainbytestudio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors"
                >
                  <span>LinkedIn: @rainbytestudio</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
              <div>
                <a
                  href="https://www.instagram.com/rainbytestudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors"
                >
                  <span>Instagram: @rainbytestudio</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
};
