import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SITE_CONTENT } from '../../data/content';
import { PROJECTS } from '../../data/projects';
import { getWorkMenuItems } from '../../utils/portfolioExplorer';
import { GlassThemeSwitcher } from './GlassThemeSwitcher';
import { GlassButton } from './GlassButton';

interface NavLinkItem {
  id: string;
  label: string;
}

interface GlassMobileMenuProps {
  isOpen: boolean;
  navLinks: NavLinkItem[];
  currentView: string;
  activeProjectId?: string;
  onNavigate: (viewId: string, projectId?: string) => void;
  onClose?: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}

export const GlassMobileMenu: React.FC<GlassMobileMenuProps> = ({
  isOpen,
  navLinks,
  currentView,
  activeProjectId,
  onNavigate,
  onClose,
  triggerRef,
}) => {
  const { language, setLanguage } = useLanguage();
  const copy = SITE_CONTENT[language].nav;
  const shouldReduceMotion = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);
  const workItems = getWorkMenuItems(PROJECTS, language);

  useEffect(() => {
    if (isOpen) {
      document.body.setAttribute('data-mobile-menu-open', 'true');
    } else {
      document.body.removeAttribute('data-mobile-menu-open');
    }
    return () => {
      document.body.removeAttribute('data-mobile-menu-open');
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !onClose) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        triggerRef?.current?.focus();
      }
    };

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        !(triggerRef?.current && triggerRef.current.contains(target))
      ) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDownOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, [isOpen, onClose, triggerRef]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          id="rainbyte-mobile-menu"
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -12, scale: 0.98 }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -12, scale: 0.98 }
          }
          transition={{
            duration: shouldReduceMotion ? 0 : 0.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="lg:hidden fixed inset-x-3 sm:inset-x-6 top-[74px] max-w-2xl mx-auto max-h-[calc(100dvh-88px)] overflow-y-auto overscroll-contain z-50 rounded-3xl liquid-glass-overlay p-5 sm:p-6 flex flex-col gap-5"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive =
                currentView === link.id ||
                (link.id === 'work' && currentView === 'project');
              return (
                <React.Fragment key={link.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  aria-current={isActive && !(link.id === 'work' && activeProjectId) ? 'page' : undefined}
                  className={`text-left px-4 py-3 min-h-[44px] rounded-2xl type-nav transition-colors flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                    isActive
                      ? 'bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16] text-[#0066DD] dark:text-[#64AAFF] font-semibold'
                      : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0066DD] dark:bg-[#64AAFF] shrink-0" />
                  )}
                </button>
                {link.id === 'work' && workItems.length > 0 && (
                  <ul className="flex flex-col gap-0.5 ml-4 pl-3 border-l border-black/[0.08] dark:border-white/[0.10]">
                    {workItems.map((item) => {
                      const current = activeProjectId === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => onNavigate('project', item.id)}
                            aria-current={current ? 'page' : undefined}
                            className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-xl text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                              current
                                ? 'text-[#0066DD] dark:text-[#64AAFF] font-semibold bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16]'
                                : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                            }`}
                          >
                            {item.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                </React.Fragment>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-black/[0.08] dark:border-white/[0.10] flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                {copy.languageLabel}
              </span>
              <div
                role="group"
                aria-label={copy.languageLabel}
                className="inline-flex items-center p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.10] gap-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                    language === 'en'
                      ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold'
                      : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('el')}
                  aria-pressed={language === 'el'}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                    language === 'el'
                      ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold'
                      : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  Ελληνικά
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                {copy.appearance}
              </span>
              <GlassThemeSwitcher variant="segmented" embedded />
            </div>

            <GlassButton
              variant="primary"
              size="lg"
              onClick={() => onNavigate('contact')}
              className="w-full"
            >
              <span>{copy.cta}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </GlassButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
