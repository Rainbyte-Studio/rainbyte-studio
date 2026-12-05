import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Project } from '../types/portfolio';
import { useLanguage } from '../context/LanguageContext';
import { ProductDemo, hasProductDemo } from './demos/ProductDemo';
import { DemoPlaybackButton, useDemosPaused } from './demos/demoPlayback';

interface ProductShowcaseProps {
  projects: Project[];
  featuredLabel: string;
  groupLabel: string;
  onOpenProject: (projectId: string) => void;
}

/**
 * Home hero card that plays each product demo in turn. It advances after a
 * demo completes a loop; with reduced motion it waits for the visitor.
 */
export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  projects,
  featuredLabel,
  groupLabel,
  onOpenProject,
}) => {
  const { language } = useLanguage();
  const reduced = Boolean(useReducedMotion());
  const paused = useDemosPaused();
  const items = projects.filter((p) => hasProductDemo(p.artKey));
  const [index, setIndex] = useState(0);

  if (items.length === 0) return null;

  const active = items[index % items.length];
  const subtitle = language === 'el' && active.el ? active.el.subtitle : active.subtitle;
  const categoryLabel =
    language === 'el' && active.el ? active.el.categoryLabel : active.categoryLabel;

  const advance = () => {
    if (!reduced && !paused) setIndex((i) => (i + 1) % items.length);
  };

  return (
    <div
      role="group"
      aria-roledescription={language === 'el' ? 'εναλλαγή προϊόντων' : 'product carousel'}
      aria-label={groupLabel}
      className="group relative h-[320px] sm:h-[420px] lg:h-[460px] rounded-3xl overflow-hidden border border-black/[0.08] dark:border-white/[0.12] hover:border-[#0066DD]/40 dark:hover:border-[#64AAFF]/45 shadow-2xl bg-white dark:bg-[#1A1B1E] transition-colors"
    >
      <button
        type="button"
        onClick={() => onOpenProject(active.id)}
        className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] rounded-3xl"
      >
        <span className="sr-only">{`${featuredLabel}: ${active.title} — ${subtitle}`}</span>
        <div className="absolute inset-0 pb-[88px] sm:pb-[96px]" aria-hidden="true">
          <ProductDemo
            key={active.id}
            productKey={active.artKey as 'yillee' | 'heyroq' | 'alongby'}
            variant="hero"
            onCycle={advance}
            showControl={false}
          />
        </div>
      </button>

      {/* Floating Liquid Glass Caption Bar */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 p-3.5 sm:p-4 rounded-2xl liquid-glass-pill flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#5A5D65] dark:text-[#A1A4AE] mb-0.5">
            <span className="type-meta-category text-[#0066DD] dark:text-[#64AAFF]">
              {featuredLabel}
            </span>
            <span aria-hidden="true" className="type-meta">·</span>
            <span className="type-meta truncate">{categoryLabel}</span>
          </div>
          <div className="type-h4 text-[#17181B] dark:text-[#F5F5F7] truncate">
            {active.title}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {!reduced && (
            <DemoPlaybackButton className="pointer-events-auto" />
          )}
          <div className="pointer-events-auto flex items-center">
            {items.map((item, idx) => {
              const isActive = idx === index % items.length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={item.title}
                  aria-current={isActive ? 'true' : undefined}
                  className="w-6 h-6 flex items-center justify-center cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-4 bg-[#0066DD] dark:bg-[#0A84FF]'
                        : 'w-1.5 bg-black/20 dark:bg-white/25'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] flex items-center justify-center transition-transform group-hover:scale-105"
          >
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </div>
  );
};
