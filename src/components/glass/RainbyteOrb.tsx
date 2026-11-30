import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles, LayoutGrid, Mail, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../context/LanguageContext';
import { SITE_CONTENT } from '../../data/content';
import { ProjectCategory } from '../../types/portfolio';

export interface RainbyteOrbProps {
  currentView: string;
  onNavigate: (
    view: string,
    projectId?: string,
    filter?: ProjectCategory
  ) => void;
}

type OrbActionId = 'start-project' | 'explore-work' | 'contact-us';

/**
 * Detects user preference for reduced motion.
 */
function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return reducedMotion;
}

/**
 * Detects whether a modal dialog or mobile navigation overlay is currently open
 * so the Orb never overlaps active dialogs or full-screen menus.
 */
function useOverlaySuppressed(): boolean {
  const [suppressed, setSuppressed] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const checkOverlays = () => {
      const hasDialog = Boolean(
        document.querySelector('[role="dialog"][aria-modal="true"]')
      );
      const hasMobileMenu =
        document.body.getAttribute('data-mobile-menu-open') === 'true';
      setSuppressed(hasDialog || hasMobileMenu);
    };

    checkOverlays();

    const observer = new MutationObserver(checkOverlays);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-mobile-menu-open', 'data-modal-open', 'style'],
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  return suppressed;
}

export const RainbyteOrb: React.FC<RainbyteOrbProps> = ({
  currentView,
  onNavigate,
}) => {
  const { language } = useLanguage();
  const orbCopy = SITE_CONTENT[language].orb;
  const prefersReducedMotion = usePrefersReducedMotion();
  const isOverlaySuppressed = useOverlaySuppressed();

  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const [menuPlacement, setMenuPlacement] = useState<'above' | 'beside'>('above');
  const [footerLiftOffset, setFooterLiftOffset] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openedViaKeyboardRef = useRef(false);

  const actions: {
    id: OrbActionId;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'start-project',
      label: orbCopy.actions.startProject,
      icon: Sparkles,
    },
    {
      id: 'explore-work',
      label: orbCopy.actions.exploreWork,
      icon: LayoutGrid,
    },
    {
      id: 'contact-us',
      label: orbCopy.actions.contactUs,
      icon: Mail,
    },
  ];

  const showTooltip =
    !isOpen &&
    !isOverlaySuppressed &&
    (isHovered || isKeyboardFocused);

  // Automatically close menu if a modal or mobile nav opens
  useEffect(() => {
    if (isOverlaySuppressed && isOpen) {
      setIsOpen(false);
    }
  }, [isOverlaySuppressed, isOpen]);

  // Observe #site-footer-bottom via IntersectionObserver to elevate the Orb cleanly above footer controls
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const footerBottomEl = document.getElementById('site-footer-bottom');
    const footerEl = document.getElementById('site-footer');
    const targetEl = footerBottomEl || footerEl;
    if (!targetEl) return;

    const computeLift = (isIntersecting: boolean) => {
      if (!isIntersecting) {
        setFooterLiftOffset(0);
        return;
      }
      const rect = targetEl.getBoundingClientRect();
      // Measure height of the footer bottom controls bar + 24px breathing room
      const neededClearance = Math.min(136, Math.max(76, Math.ceil(rect.height + 24)));
      setFooterLiftOffset(neededClearance);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          computeLift(entry.isIntersecting);
        }
      },
      {
        root: null,
        rootMargin: '0px 0px 24px 0px',
        threshold: 0,
      }
    );

    observer.observe(targetEl);

    return () => {
      observer.disconnect();
    };
  }, [currentView, language]);

  // Compute viewport-safe menu placement (above vs beside on short landscape viewports)
  const updateMenuPlacement = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    if (rect.top < 205 && rect.left > 260) {
      setMenuPlacement('beside');
    } else {
      setMenuPlacement('above');
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updateMenuPlacement();
    window.addEventListener('resize', updateMenuPlacement, { passive: true });
    return () => window.removeEventListener('resize', updateMenuPlacement);
  }, [isOpen, updateMenuPlacement]);

  // Focus first item when opened via keyboard
  useEffect(() => {
    if (isOpen && openedViaKeyboardRef.current) {
      const timer = window.setTimeout(() => {
        itemRefs.current[0]?.focus();
      }, 20);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  // Close on outside pointerdown or Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDownOutside = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handlePointerEnter = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') {
      setIsHovered(true);
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
  };

  const handleTriggerFocus = (event: React.FocusEvent<HTMLButtonElement>) => {
    if (event.currentTarget.matches(':focus-visible')) {
      setIsKeyboardFocused(true);
    }
  };

  const handleTriggerBlur = () => {
    setIsKeyboardFocused(false);
  };

  const handleTriggerClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    openedViaKeyboardRef.current = event.detail === 0;
    setIsKeyboardFocused(false);
    setIsOpen((prev) => !prev);
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      openedViaKeyboardRef.current = true;
      setIsKeyboardFocused(false);
      setIsOpen(true);
    } else if (event.key === 'Escape' && isKeyboardFocused) {
      setIsKeyboardFocused(false);
    }
  };

  const handleMenuKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    index: number
  ) => {
    const count = actions.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (index + 1) % count;
      itemRefs.current[nextIndex]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = (index - 1 + count) % count;
      itemRefs.current[prevIndex]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      itemRefs.current[count - 1]?.focus();
    } else if (event.key === 'Tab') {
      setIsOpen(false);
    }
  };

  const handleSelectAction = (actionId: OrbActionId) => {
    setIsOpen(false);
    setIsHovered(false);
    setIsKeyboardFocused(false);

    if (actionId === 'explore-work') {
      onNavigate('work', undefined, 'all');
      return;
    }

    if (actionId === 'start-project') {
      if (currentView !== 'contact') {
        onNavigate('contact');
      }
      window.setTimeout(() => {
        const formSection = document.getElementById('contact-form-section');
        const nameInput = document.getElementById('name') as HTMLInputElement | null;
        if (formSection) {
          formSection.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
        nameInput?.focus({ preventScroll: true });
      }, 120);
      return;
    }

    if (actionId === 'contact-us') {
      if (currentView !== 'contact') {
        onNavigate('contact');
      } else {
        const channelsSection = document.getElementById('contact-channels-section');
        if (channelsSection) {
          channelsSection.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'nearest',
          });
        } else {
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      }
    }
  };

  return (
    <div
      ref={containerRef}
      data-testid="rainbyte-orb-container"
      style={{
        right: 'max(1.25rem, calc(env(safe-area-inset-right, 0px) + 1.25rem))',
        bottom:
          footerLiftOffset > 0
            ? `calc(max(1.5rem, env(safe-area-inset-bottom, 0px) + 1.5rem) + ${footerLiftOffset}px)`
            : 'max(1.5rem, calc(env(safe-area-inset-bottom, 0px) + 1.5rem))',
      }}
      className={`fixed sm:right-6 lg:right-8 z-40 select-none transition-[bottom] duration-250 ease-out ${
        isOverlaySuppressed
          ? 'invisible pointer-events-none'
          : 'visible pointer-events-auto'
      }`}
    >
      {/* Discoverability Tooltip (Matches Liquid Glass Pill design system) */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            id="rainbyte-orb-tooltip"
            role="tooltip"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 6, scale: 0.96 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, x: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 4, scale: 0.97 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
            }
            className="pointer-events-none absolute right-[calc(100%+0.625rem)] top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full liquid-glass-overlay font-body text-xs font-medium text-[#17181B] dark:text-[#F5F5F7] whitespace-nowrap max-w-[calc(100vw-5.5rem)] truncate"
          >
            {orbCopy.tooltipLabel}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Quick-Action Menu (Matches Liquid Glass Pill & Dropdown design system) */}
      <AnimatePresence>
        {isOpen && !isOverlaySuppressed && (
          <motion.div
            id="rainbyte-orb-menu"
            role="menu"
            aria-label={orbCopy.menuAriaLabel}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.92,
                    y: menuPlacement === 'above' ? 8 : 0,
                    x: menuPlacement === 'beside' ? 8 : 0,
                  }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0, x: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.95,
                    y: menuPlacement === 'above' ? 6 : 0,
                    x: menuPlacement === 'beside' ? 6 : 0,
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : {
                    duration: 0.22,
                    ease: [0.16, 1, 0.3, 1],
                  }
            }
            style={{
              transformOrigin: 'bottom right',
            }}
            className={`absolute ${
              menuPlacement === 'above'
                ? 'bottom-[calc(100%+0.75rem)] right-0'
                : 'right-[calc(100%+0.75rem)] bottom-0'
            } w-max min-w-[228px] sm:min-w-[244px] max-w-[calc(100vw-2.5rem)] rounded-2xl liquid-glass-orb-menu p-1.5`}
          >
            <div className="flex flex-col gap-0.5">
              {actions.map((action, idx) => {
                const IconComponent = action.icon;
                return (
                  <button
                    key={action.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={0}
                    onClick={() => handleSelectAction(action.id)}
                    onKeyDown={(e) =>
                      handleMenuKeyDown(
                        e as unknown as React.KeyboardEvent<HTMLDivElement>,
                        idx
                      )
                    }
                    className="group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl type-nav text-[#17181B] dark:text-[#F5F5F7] hover:bg-[#0066DD]/[0.08] dark:hover:bg-[#0A84FF]/[0.16] hover:text-[#0066DD] dark:hover:text-[#64AAFF] active:scale-[0.99] transition-colors duration-150 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <IconComponent className="w-4 h-4 shrink-0 text-[#0066DD] dark:text-[#64AAFF]" />
                      <span className="truncate">{action.label}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#5A5D65] dark:text-[#A1A4AE] group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circular Button Trigger — Matches GlassButton Primary Design System */}
      <button
        ref={triggerRef}
        type="button"
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={handleTriggerFocus}
        onBlur={handleTriggerBlur}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls="rainbyte-orb-menu"
        aria-describedby={showTooltip ? 'rainbyte-orb-tooltip' : undefined}
        aria-label={isOpen ? orbCopy.triggerCloseLabel : orbCopy.triggerOpenLabel}
        className="type-button inline-flex items-center justify-center w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full bg-[#0066DD] text-white hover:bg-[#0055B8] dark:bg-[#0A84FF] dark:text-[#101113] dark:hover:bg-[#3399FF] border border-black/[0.08] dark:border-white/[0.14] shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F8] dark:focus-visible:ring-offset-[#101113]"
      >
        <Sparkles
          className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-45 scale-95' : ''
          }`}
        />
      </button>
    </div>
  );
};
