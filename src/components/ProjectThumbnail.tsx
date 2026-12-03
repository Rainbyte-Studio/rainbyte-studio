import React from 'react';
import { Project } from '../types/portfolio';

interface ProjectThumbnailProps {
  project: Project;
  className?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Small project visual for lists and pickers. Uses the approved cover image
 * when one exists; otherwise a neutral monogram tile in the project's
 * theme color (used by in-house products presented through live demos).
 */
export const ProjectThumbnail: React.FC<ProjectThumbnailProps> = ({
  project,
  className = '',
  loading,
}) => {
  if (project.coverImage) {
    return (
      <img
        src={project.coverImage}
        alt={project.title}
        loading={loading}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={project.title}
      style={{ backgroundColor: project.themeColor }}
      className={`flex items-center justify-center text-white font-semibold ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.14] ${className}`}
    >
      <span aria-hidden="true" className="type-meta-category leading-none">
        {project.title.charAt(0)}
      </span>
    </div>
  );
};
