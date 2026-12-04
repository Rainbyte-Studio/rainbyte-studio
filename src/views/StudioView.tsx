import React from 'react';
import { ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import {
  BEHANCE_PROFILE_URL,
  CONTACT_EMAILS,
  STUDIO_PRINCIPLES,
  STUDIO_PRINCIPLES_EL,
} from '../data/projects';
import { SITE_CONTENT } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { GlassPanel } from '../components/glass';

interface StudioViewProps {
  onNavigate: (view: string, projectId?: string) => void;
}

export const StudioView: React.FC<StudioViewProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const copy = SITE_CONTENT[language].studio;
  const principlesList = language === 'el' ? STUDIO_PRINCIPLES_EL : STUDIO_PRINCIPLES;

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-12 max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
      {/* 1. Who We Are Header */}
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
        <p className="type-body-lg text-[#17181B] dark:text-[#F5F5F7] max-w-[62ch]">
          {copy.header.intro}
        </p>
      </motion.div>

      {/* Who We Are Extended Editorial Narrative & Founder Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 mb-16 sm:mb-24">
        <div className="lg:col-span-7 min-w-0 space-y-6 text-[#5A5D65] dark:text-[#A1A4AE] type-body">
          <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block">
            {copy.whoWeAre.eyebrow}
          </span>
          <p className="max-w-[64ch] text-[#17181B] dark:text-[#F5F5F7] type-body-lg">
            {copy.whoWeAre.p1}
          </p>
          <p className="max-w-[64ch]">{copy.whoWeAre.p2}</p>
          <p className="max-w-[64ch]">{copy.whoWeAre.p3}</p>
        </div>

        {/* Right Column: Creative Direction & Verified Channels */}
        <div className="lg:col-span-5 min-w-0 space-y-6">
          <GlassPanel variant="surface" padding="md" rounded="3xl">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div className="min-w-0">
                <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-1">
                  {copy.founder.roleLabel}
                </span>
                <h2 className="type-h3 text-[#17181B] dark:text-[#F5F5F7]">
                  {copy.founder.name}
                </h2>
              </div>
              <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] shrink-0">
                {copy.founder.location}
              </span>
            </div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] mb-5">
              {copy.founder.bio}
            </p>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 type-meta-category pt-4 border-t border-black/[0.08] dark:border-white/[0.10]">
              <a
                href={BEHANCE_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0066DD] dark:text-[#64AAFF] hover:underline"
              >
                <span>Behance</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
              <span className="text-[#5A5D65] dark:text-[#A1A4AE]">·</span>
              <a
                href="https://www.linkedin.com/company/rainbytestudio/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
              <span className="text-[#5A5D65] dark:text-[#A1A4AE]">·</span>
              <a
                href="https://www.instagram.com/rainbytestudio"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors"
              >
                <span>Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
              <span className="text-[#5A5D65] dark:text-[#A1A4AE]">·</span>
              <a
                href={`mailto:${CONTACT_EMAILS.general}`}
                className="text-[#0066DD] dark:text-[#64AAFF] hover:underline break-all"
              >
                {CONTACT_EMAILS.general}
              </a>
            </div>
          </GlassPanel>
        </div>
      </div>

      {/* 2. Our Approach — Four Stages */}
      <section className="py-16 sm:py-20 border-t border-black/[0.08] dark:border-white/[0.10]">
        <div className="max-w-3xl mb-10 sm:mb-12 min-w-0">
          <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2.5">
            {copy.approach.eyebrow}
          </span>
          <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-4">
            {copy.approach.heading}
          </h2>
          <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE]">
            {copy.approach.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {copy.approach.stages.map((stage) => (
            <GlassPanel
              key={stage.number}
              variant="surface"
              padding="md"
              rounded="3xl"
              className="flex flex-col justify-between"
            >
              <div>
                <span className="type-meta text-[#0066DD] dark:text-[#64AAFF] font-semibold block mb-4">
                  {stage.number}.
                </span>
                <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-3">
                  {stage.title}
                </h3>
                <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                  {stage.description}
                </p>
              </div>
            </GlassPanel>
          ))}
        </div>

        <p className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
          {copy.approach.note}
        </p>

        <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] mt-6 max-w-[70ch]">
          {copy.approach.ownProduct.text}{' '}
          <button
            type="button"
            onClick={() => onNavigate('project', 'yillee')}
            className="inline font-semibold text-[#0066DD] dark:text-[#64AAFF] underline underline-offset-4 decoration-1 hover:decoration-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
          >
            {copy.approach.ownProduct.linkLabel}
          </button>
        </p>
      </section>

      {/* 3. What We Believe — Three Principles */}
      <section className="py-16 sm:py-20 border-t border-black/[0.08] dark:border-white/[0.10]">
        <div className="max-w-3xl mb-10 sm:mb-12 min-w-0">
          <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-2.5">
            {copy.beliefs.eyebrow}
          </span>
          <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7] mb-4">
            {copy.beliefs.heading}
          </h2>
          <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE]">
            {copy.beliefs.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {principlesList.map((principle) => (
            <GlassPanel
              key={principle.number}
              variant="surface"
              padding="md"
              rounded="3xl"
              className="space-y-4"
            >
              <span className="type-meta text-[#0066DD] dark:text-[#64AAFF] font-semibold block">
                {principle.number}.
              </span>
              <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7]">
                {principle.title}
              </h3>
              <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
                {principle.description}
              </p>
            </GlassPanel>
          ))}
        </div>
      </section>

      {/* 4. Collaboration Section */}
      <section className="py-16 sm:py-20 border-t border-black/[0.08] dark:border-white/[0.10]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block">
              {copy.collaboration.eyebrow}
            </span>
            <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7]">
              {copy.collaboration.heading}
            </h2>
            <p className="type-body-lg text-[#17181B] dark:text-[#F5F5F7]">
              {copy.collaboration.p1}
            </p>
            <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
              {copy.collaboration.p2}
            </p>
          </div>

          <div className="lg:col-span-6 min-w-0 space-y-4">
            {copy.collaboration.pillars.map((pillar, idx) => (
              <GlassPanel
                key={idx}
                variant="surface"
                padding="md"
                rounded="2xl"
              >
                <h3 className="type-h4 text-[#17181B] dark:text-[#F5F5F7] mb-1.5">
                  {pillar.title}
                </h3>
                <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                  {pillar.description}
                </p>
              </GlassPanel>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
