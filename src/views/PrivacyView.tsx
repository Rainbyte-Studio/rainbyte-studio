import React from 'react';
import { Cookie, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PRIVACY_COPY, PRIVACY_LAST_UPDATED } from '../data/privacyCopy';
import { CONTACT_EMAILS } from '../data/projects';
import { openConsentSettings } from '../analytics/analytics';
import { GlassButton, GlassPanel } from '../components/glass';

export const PrivacyView: React.FC = () => {
  const { language } = useLanguage();
  const copy = PRIVACY_COPY[language];

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-16 max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
      <header className="max-w-3xl mb-10 sm:mb-14">
        <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] block mb-3">{copy.eyebrow}</span>
        <h1 className="type-h1 text-[#17181B] dark:text-[#F5F5F7] mb-5">{copy.title}</h1>
        <p className="type-body-lg text-[#5A5D65] dark:text-[#A1A4AE] mb-4">{copy.intro}</p>
        <p className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
          {copy.lastUpdatedLabel}: <time dateTime={PRIVACY_LAST_UPDATED}>{copy.lastUpdated}</time>
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        <nav aria-label={copy.title} className="hidden lg:block lg:col-span-3">
          <ul className="sticky top-32 space-y-2">
            {copy.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#0066DD] dark:hover:text-[#64AAFF] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
                >
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="lg:col-span-9 min-w-0 max-w-3xl space-y-10">
          {copy.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-32">
              <h2 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-3">{section.heading}</h2>
              {section.paragraphs.map((paragraph, idx) => (
                <React.Fragment key={idx}>
                  <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] mb-3">{paragraph}</p>
                  {idx === 0 && section.items && (
                    <ul className="mb-4 space-y-1.5 pl-5 list-disc marker:text-[#0066DD] dark:marker:text-[#64AAFF]">
                      {section.items.map((item) => (
                        <li key={item} className="type-body text-[#5A5D65] dark:text-[#A1A4AE]">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </React.Fragment>
              ))}

              {section.id === 'analytics' && (
                <GlassButton variant="glass" size="sm" onClick={openConsentSettings} className="mt-1">
                  <Cookie aria-hidden="true" className="w-4 h-4 shrink-0" />
                  <span>{copy.cookieSettingsButton}</span>
                </GlassButton>
              )}

              {section.id === 'cookies' && (
                <GlassPanel variant="surface" padding="none" rounded="2xl" className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[560px]">
                    <caption className="sr-only">{copy.storageHeading}</caption>
                    <thead>
                      <tr className="border-b border-black/[0.08] dark:border-white/[0.10]">
                        {copy.storageColumns.map((col) => (
                          <th key={col} scope="col" className="px-4 py-3 type-eyebrow text-[#17181B] dark:text-[#F5F5F7]">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {copy.storageRows.map((row) => (
                        <tr key={row.name} className="border-b last:border-0 border-black/[0.06] dark:border-white/[0.08] align-top">
                          <th scope="row" className="px-4 py-3 font-mono text-xs font-normal text-[#17181B] dark:text-[#F5F5F7] break-all">
                            {row.name}
                          </th>
                          <td className="px-4 py-3 text-[#5A5D65] dark:text-[#A1A4AE]">{row.purpose}</td>
                          <td className="px-4 py-3 text-[#5A5D65] dark:text-[#A1A4AE] whitespace-nowrap">{row.duration}</td>
                          <td className="px-4 py-3 text-[#5A5D65] dark:text-[#A1A4AE]">{row.basis}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </GlassPanel>
              )}
            </section>
          ))}

          <div className="pt-6 border-t border-black/[0.08] dark:border-white/[0.10] flex flex-wrap items-center gap-3">
            <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">{copy.contactLabel}:</span>
            <a
              href={`mailto:${CONTACT_EMAILS.general}`}
              className="inline-flex items-center gap-1.5 font-mono text-sm text-[#0066DD] dark:text-[#64AAFF] hover:underline"
            >
              <Mail aria-hidden="true" className="w-4 h-4" />
              {CONTACT_EMAILS.general}
            </a>
          </div>
        </article>
      </div>
    </div>
  );
};
