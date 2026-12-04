import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { PROJECTS } from '../../data/projects';
import { getWorkMenuItems } from '../../utils/portfolioExplorer';
import { useLanguage } from '../../context/LanguageContext';
import { SITE_CONTENT } from '../../data/content';

interface GlassWorkMenuProps {
  label: string;
  isActive: boolean;
  activeProjectId?: string;
  onNavigate: (view: string, projectId?: string) => void;
}

/**
 * Desktop "Work" navigation item: the label still navigates to /work, and a
 * separate chevron toggle discloses links to the published products.
 * Disclosure pattern (button + aria-expanded + list of links), not an ARIA menu,
 * because these are site navigation links.
 */
export const GlassWorkMenu: React.FC<GlassWorkMenuProps> = ({
  label,
  isActive,
  activeProjectId,
  onNavigate,
}) => {
  const { language } = useLanguage();
  const copy = SITE_CONTENT[language].nav;
  const items = getWorkMenuItems(PROJECTS, language);
  const shouldReduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const linkRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusFirstOnOpenRef = useRef(false);
  const panelId = 'rainbyte-work-menu';

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && focusFirstOnOpenRef.current) {
      focusFirstOnOpenRef.current = false;
      linkRefs.current[0]?.focus();
    }
  }, [open]);

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null;
    if (next && containerRef.current && !containerRef.current.contains(next)) {
      setOpen(false);
    }
  };

  const go = (view: string, projectId?: string) => {
    setOpen(false);
    onNavigate(view, projectId);
  };

  const handleToggleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (open) {
        linkRefs.current[0]?.focus();
      } else {
        focusFirstOnOpenRef.current = true;
        setOpen(true);
      }
    }
  };

  const handleLinkKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = linkRefs.current.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      linkRefs.current[(index + 1) % count]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      linkRefs.current[(index - 1 + count) % count]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      linkRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      linkRefs.current[count - 1]?.focus();
    }
  };

  const labelClass = isActive
    ? 'text-[#0066DD] dark:text-[#64AAFF] font-semibold'
    : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]';

  return (
    <div ref={containerRef} className="relative" onBlur={handleBlur}>
      <div
        className={`flex items-center rounded-full transition-colors ${
          isActive ? 'bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16]' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => go('work')}
          aria-current={isActive && !activeProjectId ? 'page' : undefined}
          className={`type-nav relative pl-3.5 xl:pl-4 pr-1 py-2 min-h-[38px] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${labelClass}`}
        >
          {label}
        </button>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={copy.workMenuToggle}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={handleToggleKeyDown}
          className={`min-w-[30px] min-h-[38px] pr-2.5 pl-1 rounded-full flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${labelClass}`}
        >
          <ChevronDown
            aria-hidden="true"
            className={`w-3.5 h-3.5 ${shouldReduceMotion ? '' : 'transition-transform duration-200'} ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      <div
        id={panelId}
        hidden={!open}
        className="absolute left-0 top-full mt-2 w-72 p-2 rounded-2xl liquid-glass-overlay z-50"
      >
        <ul className="flex flex-col gap-0.5">
          {items.map((item, idx) => {
            const current = activeProjectId === item.id;
            return (
              <li key={item.id}>
                <button
                  ref={(el) => {
                    linkRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => go('project', item.id)}
                  onKeyDown={(e) => handleLinkKeyDown(e, idx)}
                  aria-current={current ? 'page' : undefined}
                  className={`w-full text-left px-3 py-2.5 rounded-xl cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                    current
                      ? 'bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16]'
                      : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <span
                    className={`block type-nav ${
                      current
                        ? 'text-[#0066DD] dark:text-[#64AAFF] font-semibold'
                        : 'text-[#17181B] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {item.title}
                  </span>
                  <span className="block text-xs leading-snug text-[#5A5D65] dark:text-[#A1A4AE] mt-0.5">
                    {item.subtitle}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="mt-1 pt-1 border-t border-black/[0.08] dark:border-white/[0.10]">
            <button
              ref={(el) => {
                linkRefs.current[items.length] = el;
              }}
              type="button"
              onClick={() => go('work')}
              onKeyDown={(e) => handleLinkKeyDown(e, items.length)}
              className="w-full text-left px-3 py-2.5 rounded-xl type-nav text-[#0066DD] dark:text-[#64AAFF] font-semibold flex items-center justify-between gap-2 cursor-pointer hover:bg-black/[0.04] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              <span>{copy.allWork}</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
};
