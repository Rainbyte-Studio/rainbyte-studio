import React from 'react';
import { Project } from '../types/portfolio';
import { useLanguage } from '../context/LanguageContext';
import { SITE_CONTENT } from '../data/content';
import { ProductDemo, hasProductDemo } from './demos/ProductDemo';

interface ProjectMediaArtProps {
  artKey?: string;
  project?: Project;
  variant?: 'card' | 'modal' | 'hero';
  interactive?: boolean;
  className?: string;
}

export const ProjectMediaArt: React.FC<ProjectMediaArtProps> = ({
  artKey,
  project,
  variant = 'card',
  className = '',
}) => {
  const { language } = useLanguage();
  const demoKey = artKey || project?.artKey;

  if (hasProductDemo(demoKey)) {
    return <ProductDemo productKey={demoKey} variant={variant} className={className} />;
  }

  const detailCopy = SITE_CONTENT[language].projectDetail;

  const categoryLabel =
    project && language === 'el' && project.el
      ? project.el.categoryLabel
      : project?.categoryLabel || '';

  const isHero = variant === 'hero';

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#EFEFF2] dark:bg-[#141518] flex flex-col justify-center items-center p-6 sm:p-8 select-none ${className}`}
    >
      <div className="flex flex-col items-center text-center max-w-lg mx-auto min-w-0">
        {categoryLabel && (
          <span className="type-eyebrow text-[#0066DD] dark:text-[#64AAFF] mb-2 break-words">
            {categoryLabel}
          </span>
        )}

        <div
          className={`${
            isHero ? 'type-h2' : 'type-h3'
          } text-[#17181B] dark:text-[#F5F5F7] mb-1.5 break-words`}
        >
          {project?.title || 'Rainbyte Studio'}
        </div>

        {project?.client && (
          <p className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
            {detailCopy.clientLabel}: {project.client}
          </p>
        )}
      </div>
    </div>
  );
};
