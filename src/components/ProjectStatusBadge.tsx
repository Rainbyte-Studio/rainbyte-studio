import React from 'react';
import type { Project } from '../types/portfolio';
import { useLanguage } from '../context/LanguageContext';
import { PRODUCT_COPY } from '../data/productCopy';

const TONE: Record<string, string> = {
  live: 'bg-[#0D8A52]/10 text-[#0D8A52] dark:bg-[#34D399]/15 dark:text-[#34D399]',
  beta: 'bg-[#B45309]/10 text-[#B45309] dark:bg-[#FBBF24]/15 dark:text-[#FBBF24]',
  'in-development': 'bg-black/[0.06] text-[#5A5D65] dark:bg-white/[0.08] dark:text-[#A1A4AE]',
};

/** Small pill for a product's public stage. Renders nothing when unset. */
export const ProjectStatusBadge: React.FC<{ project: Project; className?: string }> = ({
  project,
  className = '',
}) => {
  const { language } = useLanguage();
  if (!project.status) return null;
  const copy = PRODUCT_COPY[language];
  const label = copy.status[project.status];
  return (
    <span
      title={`${copy.statusPrefix}: ${label}`}
      className={`inline-flex items-center h-[22px] px-2.5 rounded-full text-[11px] font-semibold tracking-wide whitespace-nowrap ${TONE[project.status]} ${className}`}
    >
      <span className="sr-only">{copy.statusPrefix}: </span>
      {label}
    </span>
  );
};
