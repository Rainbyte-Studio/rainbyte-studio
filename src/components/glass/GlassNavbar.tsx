import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { LOGO_WHITE_PATH, LOGO_BLACK_PATH } from '../../data/projects';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SITE_CONTENT } from '../../data/content';
import { GlassThemeSwitcher } from './GlassThemeSwitcher';
import { GlassMobileMenu } from './GlassMobileMenu';
import { GlassButton } from './GlassButton';
import { GlassWorkMenu } from './GlassWorkMenu';

interface GlassNavbarProps {
  currentView: string;
  /** Open product page id, used to mark the current item in the Work menu. */
  activeProjectId?: string;
  onNavigate: (view: string, projectId?: string) => void;
}

export const GlassNavbar: React.FC<GlassNavbarProps> = ({
  currentView,
  activeProjectId,
  onNavigate,
}) => {
  const { resolvedTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const copy = SITE_CONTENT[language].nav;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', label: copy.home },
    { id: 'work', label: copy.work },
    { id: 'services', label: copy.services },
    { id: 'studio', label: copy.studio },
    { id: 'contact', label: copy.contact },
  ];

  const handleNavClick = (viewId: string, projectId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(viewId, projectId);
  };

  const currentProjectId = currentView === 'project' ? activeProjectId : undefined;

  // Official Rainbyte Studio Logo: Black in Light Mode, White in Dark Mode
  const logoSrc = resolvedTheme === 'dark' ? LOGO_WHITE_PATH : LOGO_BLACK_PATH;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pb-2 pointer-events-none">
        <div
          className={`max-w-6xl mx-auto pointer-events-auto rounded-full px-4 sm:px-6 transition-[padding,box-shadow,border-color] duration-300 flex items-center justify-between gap-3 lg:gap-6 ${
            scrolled
              ? 'py-2 liquid-glass-nav-scrolled'
              : 'py-2.5 liquid-glass-nav'
          }`}
        >
          {/* Zone 1: Official Rainbyte Studio Logo (Preserved, fully opaque) */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-left flex items-center gap-2 group cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] rounded-lg"
            aria-label="Rainbyte Studio Home"
          >
            {!logoError ? (
              <img
                src={logoSrc}
                alt="Rainbyte Studio"
                width={362}
                height={409}
                onError={() => setLogoError(true)}
                className="h-6 sm:h-7 md:h-8 w-auto object-contain"
              />
            ) : (
              <span className="font-display text-lg sm:text-xl font-medium tracking-tight text-[#17181B] dark:text-[#F5F5F7]">
                rainbyte.
              </span>
            )}
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links (Desktop lg: 1024px+) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 xl:gap-1.5"
          >
            {navLinks.map((link) => {
              const isActive =
                currentView === link.id ||
                (link.id === 'work' && currentView === 'project');
              if (link.id === 'work') {
                return (
                  <GlassWorkMenu
                    key={link.id}
                    label={link.label}
                    isActive={isActive}
                    activeProjectId={currentProjectId}
                    onNavigate={handleNavClick}
                  />
                );
              }
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`type-nav relative px-3.5 xl:px-4 py-2 min-h-[38px] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                    isActive
                      ? 'text-[#0066DD] dark:text-[#64AAFF] font-semibold bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16]'
                      : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Functional Language Switch + Theme Switcher + Primary Action (lg: 1024px+) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label={copy.languageLabel}
              className="inline-flex items-center p-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.10]"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`px-2.5 py-1 min-h-[30px] rounded-full text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                  language === 'en'
                    ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold'
                    : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('el')}
                aria-pressed={language === 'el'}
                className={`px-2.5 py-1 min-h-[30px] rounded-full text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                  language === 'el'
                    ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold'
                    : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                }`}
              >
                EL
              </button>
            </div>

            <GlassThemeSwitcher variant="compact" />

            <GlassButton
              variant="primary"
              size="sm"
              onClick={() => handleNavClick('contact')}
              className="group whitespace-nowrap"
            >
              <span>{copy.cta}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </GlassButton>
          </div>

          {/* Compact Controls for Mobile & Tablet Portrait (<1024px) */}
          <div className="flex lg:hidden items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'el' : 'en')}
              className="min-w-[40px] min-h-[40px] px-2.5 rounded-full text-xs font-semibold bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16] text-[#0066DD] dark:text-[#64AAFF] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              <span className="sr-only">{copy.languageLabel}: </span>
              {language === 'en' ? 'EL' : 'EN'}
            </button>
            <GlassThemeSwitcher variant="compact" />
            <button
              ref={mobileMenuTriggerRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="rainbyte-mobile-menu"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#17181B] dark:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Menu Overlay */}
      <GlassMobileMenu
        isOpen={mobileMenuOpen}
        navLinks={navLinks}
        currentView={currentView}
        activeProjectId={currentProjectId}
        onNavigate={handleNavClick}
        onClose={() => setMobileMenuOpen(false)}
        triggerRef={mobileMenuTriggerRef}
      />
    </>
  );
};
