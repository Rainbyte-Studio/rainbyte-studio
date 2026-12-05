import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  BEHANCE_PROFILE_URL,
  CONTACT_EMAILS,
  LOGO_WHITE_PATH,
  LOGO_BLACK_PATH,
  PUBLISHED_PROJECTS,
  BUSINESS_REGISTRY,
} from '../data/projects';
import { PRODUCT_COPY } from '../data/productCopy';
import { CONSENT_COPY } from '../data/consentCopy';
import { openConsentSettings } from '../analytics/analytics';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { SITE_CONTENT } from '../data/content';
import { GlassThemeSwitcher } from './glass';

interface FooterProps {
  onNavigate: (view: string, projectId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();
  const { resolvedTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const copy = SITE_CONTENT[language].footer;
  const navCopy = SITE_CONTENT[language].nav;
  const productCopy = PRODUCT_COPY[language];
  // Published products with a public site; drafts never appear.
  const footerProducts = PUBLISHED_PROJECTS.filter((p) => p.projectUrl);
  const [logoError, setLogoError] = useState(false);

  const logoSrc = resolvedTheme === 'dark' ? LOGO_WHITE_PATH : LOGO_BLACK_PATH;

  return (
    <footer
      id="site-footer"
      className="border-t border-black/[0.08] dark:border-white/[0.10] bg-white dark:bg-[#101113] text-[#5A5D65] dark:text-[#A1A4AE] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-14 md:py-20">
        {/* Studio Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12">
          {/* Col 1: Studio info & Official Logo */}
          <div className="sm:col-span-2 min-w-0">
            <div className="mb-4">
              {!logoError ? (
                <img
                  src={logoSrc}
                  alt="Rainbyte Studio"
                  width={362}
                  height={409}
                  onError={() => setLogoError(true)}
                  className="h-8 md:h-9 w-auto object-contain"
                />
              ) : (
                <div className="font-display text-xl font-medium text-[#17181B] dark:text-[#F5F5F7] tracking-tight">
                  rainbyte.
                </div>
              )}
            </div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] max-w-md mb-6">
              {copy.studioBio}
            </p>
            <div className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
              <span>{copy.availabilityNote}</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="min-w-0">
            <div className="type-eyebrow text-[#17181B] dark:text-[#F5F5F7] mb-4">
              {copy.navTitle}
            </div>
            <ul className="space-y-2.5">
              {[
                { id: 'home', label: navCopy.home },
                { id: 'work', label: navCopy.work },
                { id: 'services', label: navCopy.services },
                { id: 'studio', label: navCopy.studio },
                { id: 'contact', label: navCopy.contact },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                    }}
                    className="type-nav hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] rounded"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Our products (external sites) */}
          {footerProducts.length > 0 && (
            <div className="min-w-0">
              <div className="type-eyebrow text-[#17181B] dark:text-[#F5F5F7] mb-4">
                {copy.productsTitle}
              </div>
              <ul className="space-y-2.5">
                {footerProducts.map((product) => (
                  <li key={product.id}>
                    <a
                      href={product.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex flex-col rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                    >
                      <span className="type-nav inline-flex items-center gap-1.5 group-hover:text-[#0066DD] dark:group-hover:text-[#64AAFF] transition-colors">
                        {product.title}
                        <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                      </span>
                      <span className="font-mono text-xs text-[#6B6F79] dark:text-[#7D818C]">
                        {new URL(product.projectUrl!).hostname}
                      </span>
                      <span className="sr-only"> {productCopy.opensProductSite}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Col 4: Direct Connect */}
          <div className="min-w-0">
            <div className="type-eyebrow text-[#17181B] dark:text-[#F5F5F7] mb-4">
              {copy.inquiriesTitle}
            </div>
            <ul className="space-y-3">
              <li>
                <span className="block type-meta text-[#5A5D65] dark:text-[#A1A4AE] mb-0.5">
                  {copy.generalEmailLabel}
                </span>
                <a
                  href={`mailto:${CONTACT_EMAILS.general}`}
                  className="text-[#0066DD] dark:text-[#64AAFF] hover:underline transition-colors block font-mono text-xs break-all"
                >
                  {CONTACT_EMAILS.general}
                </a>
              </li>
              <li>
                <span className="block type-meta text-[#5A5D65] dark:text-[#A1A4AE] mb-0.5">
                  {copy.supportEmailLabel}
                </span>
                <a
                  href={`mailto:${CONTACT_EMAILS.support}`}
                  className="text-[#0066DD] dark:text-[#64AAFF] hover:underline transition-colors block font-mono text-xs break-all"
                >
                  {CONTACT_EMAILS.support}
                </a>
              </li>
              <li>
                <a
                  href={BEHANCE_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors type-meta"
                >
                  <span>{copy.behanceLinkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/rainbytestudio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors type-meta"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/rainbytestudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors type-meta"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </li>
              <li className="pt-1 type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
                <span>{copy.locationNote}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright, Language Switch & Segmented Theme Switcher */}
        <div
          id="site-footer-bottom"
          className="pt-8 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4 type-meta text-[#5A5D65] dark:text-[#A1A4AE]"
        >
          <div className="text-center md:text-left flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1">
            <span>© {currentYear} {copy.rightsReserved}</span>
            <span>
              {language === 'el' ? 'ΓΕΜΗ' : 'GEMI'} {BUSINESS_REGISTRY.gemiNumber} · {language === 'el' ? 'ΑΦΜ' : 'Tax ID'} {BUSINESS_REGISTRY.taxId}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="underline underline-offset-4 decoration-1 hover:text-[#0066DD] dark:hover:text-[#64AAFF] cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              {copy.privacyLink}
            </button>
            <button
              type="button"
              onClick={openConsentSettings}
              className="underline underline-offset-4 decoration-1 hover:text-[#0066DD] dark:hover:text-[#64AAFF] cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
            >
              {CONSENT_COPY[language].footerLink}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 max-w-full">
            <div className="inline-flex items-center p-1 rounded-full liquid-glass gap-0.5">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                  language === 'en'
                    ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113]'
                    : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('el')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                  language === 'el'
                    ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113]'
                    : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
                }`}
              >
                Ελληνικά
              </button>
            </div>
            <GlassThemeSwitcher variant="segmented" />
          </div>
        </div>
      </div>
    </footer>
  );
};
