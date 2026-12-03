import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  ExternalLink,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PUBLISHED_PROJECTS } from '../data/projects';
import { ProjectMediaArt } from './ProjectMediaArt';
import {
  FinderNeedId,
  FinderPriorityId,
  InquiryLaunchContext,
  ServiceFinderAnswers,
} from '../types/inquiry';
import {
  FINDER_NEED_OPTIONS,
  FINDER_PRIORITY_OPTIONS,
} from '../utils/inquiryValidation';
import {
  computeServiceRecommendations,
  getServicesForProject,
  getSuggestedPrioritiesForNeeds,
} from '../utils/serviceMatching';
import { GlassButton, GlassPanel } from './glass';

interface ServiceFinderProps {
  onStartInquiry: (context: InquiryLaunchContext) => void;
  onViewProject?: (projectId: string) => void;
  initialAnswers?: ServiceFinderAnswers;
  compact?: boolean;
}

export const ServiceFinder: React.FC<ServiceFinderProps> = ({
  onStartInquiry,
  onViewProject,
  initialAnswers,
  compact = false,
}) => {
  const { language } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedNeeds, setSelectedNeeds] = useState<FinderNeedId[]>(
    initialAnswers?.needs || []
  );
  const [selectedPriorities, setSelectedPriorities] = useState<
    FinderPriorityId[]
  >(initialAnswers?.priorities || []);
  const [stepError, setStepError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const suggestedPriorities = useMemo(
    () => getSuggestedPrioritiesForNeeds(selectedNeeds),
    [selectedNeeds]
  );

  // Sort priorities so suggested ones based on Step 1 appear first while preserving all options
  const orderedPriorityOptions = useMemo(() => {
    const suggestedSet = new Set(suggestedPriorities);
    return [...FINDER_PRIORITY_OPTIONS].sort((a, b) => {
      const aSuggested = suggestedSet.has(a.id) ? 0 : 1;
      const bSuggested = suggestedSet.has(b.id) ? 0 : 1;
      return aSuggested - bSuggested;
    });
  }, [suggestedPriorities]);

  const recommendation = useMemo(
    () =>
      computeServiceRecommendations(
        { needs: selectedNeeds, priorities: selectedPriorities },
        PUBLISHED_PROJECTS
      ),
    [selectedNeeds, selectedPriorities]
  );

  const toggleNeed = (id: FinderNeedId) => {
    setStepError(null);
    setSelectedNeeds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const togglePriority = (id: FinderPriorityId) => {
    setStepError(null);
    setSelectedPriorities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNextFromStep1 = () => {
    if (selectedNeeds.length === 0) {
      setStepError(
        language === 'el'
          ? 'Επιλέξτε τουλάχιστον μία επιλογή για να συνεχίσετε.'
          : 'Please select at least one option to continue.'
      );
      return;
    }
    setStepError(null);
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    if (selectedPriorities.length === 0) {
      setStepError(
        language === 'el'
          ? 'Επιλέξτε τουλάχιστον μία προτεραιότητα για να δείτε τις προτάσεις σας.'
          : 'Please select at least one priority to view your tailored recommendations.'
      );
      return;
    }
    setStepError(null);
    setStep(3);
  };

  const handleReset = () => {
    setSelectedNeeds([]);
    setSelectedPriorities([]);
    setStepError(null);
    setStep(1);
  };

  const handleStartProjectWithRecommendations = () => {
    onStartInquiry({
      mode: 'inquiry',
      source: 'service-finder',
      preselectedServices: recommendation.preselectedInquiryServices,
      serviceFinderAnswers: {
        needs: selectedNeeds,
        priorities: selectedPriorities,
      },
      skipStep1IfPreselected: true,
    });
  };

  const handleStartSimilarFromRecommendedProject = (projectId: string) => {
    const project = PUBLISHED_PROJECTS.find((p) => p.id === projectId);
    if (!project) return;
    const projectServices = getServicesForProject(project);
    const mergedServices = Array.from(
      new Set([...recommendation.preselectedInquiryServices, ...projectServices])
    );
    onStartInquiry({
      mode: 'inquiry',
      source: 'portfolio-project',
      referenceProjectId: project.id,
      preselectedServices: mergedServices,
      serviceFinderAnswers: {
        needs: selectedNeeds,
        priorities: selectedPriorities,
      },
      skipStep1IfPreselected: true,
    });
  };

  return (
    <div
      ref={containerRef}
      aria-label={
        language === 'el'
          ? 'Διαδραστικός Οδηγός Εύρεσης Υπηρεσιών'
          : 'Interactive Service Finder'
      }
    >
      <GlassPanel
        variant="surface"
        padding={compact ? 'md' : 'lg'}
        rounded="3xl"
      >
        {/* Top Progress Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-black/[0.08] dark:border-white/[0.10]">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 border border-[#0066DD]/25 dark:border-[#64AAFF]/30 flex items-center justify-center text-[#0066DD] dark:text-[#64AAFF] shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="type-eyebrow text-[#0066DD] dark:text-[#64AAFF] block">
                {language === 'el'
                  ? 'Διαδραστικός Οδηγός Υπηρεσιών'
                  : 'Interactive Service Finder'}
              </span>
              <h3 className="type-h3 text-[#17181B] dark:text-[#F5F5F7]">
                {step === 1 &&
                  (language === 'el'
                    ? '1. Τι θέλετε να δημιουργήσετε;'
                    : '1. What are you looking to create?')}
                {step === 2 &&
                  (language === 'el'
                    ? '2. Τι έχει μεγαλύτερη σημασία;'
                    : '2. What matters most for this project?')}
                {step === 3 &&
                  (language === 'el'
                    ? '3. Η Προτεινόμενη Κατεύθυνση Έργου'
                    : '3. Your Recommended Project Direction')}
              </h3>
            </div>
          </div>

          {/* Step Indicator Controls */}
          <div
            className="flex items-center gap-2 shrink-0"
            role="group"
            aria-label={language === 'el' ? 'Βήματα οδηγού' : 'Finder steps'}
          >
            {[1, 2, 3].map((s) => {
              const isCurrent = step === s;
              const isComplete = step > s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={s > step}
                  onClick={() => {
                    if (s < step) {
                      setStepError(null);
                      setStep(s as 1 | 2 | 3);
                    }
                  }}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isCurrent
                      ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] shadow-xs'
                      : isComplete
                      ? 'bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 text-[#0066DD] dark:text-[#64AAFF] hover:bg-[#0066DD]/20 cursor-pointer'
                      : 'bg-[#F7F7F8] dark:bg-[#101113] text-[#5A5D65] dark:text-[#A1A4AE] opacity-60 cursor-not-allowed'
                  }`}
                >
                  {isComplete ? <Check className="w-3.5 h-3.5" /> : null}
                  <span>{language === 'el' ? `Βήμα ${s}` : `Step ${s}`}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 1: Needs Selection */}
        {step === 1 && (
          <div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] mb-6">
              {language === 'el'
                ? 'Επιλέξτε μία ή περισσότερες περιοχές που ταιριάζουν στους στόχους σας. Οι απαντήσεις σας θα μεταφερθούν αυτόματα στη φόρμα έργου.'
                : 'Select one or more areas that match what you have in mind. Your selections carry forward automatically so you never have to repeat yourself.'}
            </p>

            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6"
              role="group"
              aria-label={
                language === 'el'
                  ? 'Τι θέλετε να δημιουργήσετε'
                  : 'What are you looking to create'
              }
            >
              {FINDER_NEED_OPTIONS.map((option) => {
                const selected = selectedNeeds.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleNeed(option.id)}
                    className={`text-left p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                      selected
                        ? 'bg-[#0066DD]/[0.07] dark:bg-[#0A84FF]/[0.12] border-[#0066DD] dark:border-[#64AAFF] shadow-xs'
                        : 'bg-[#F7F7F8]/80 dark:bg-[#101113]/80 border-black/[0.08] dark:border-white/[0.10] hover:border-[#0066DD]/40 dark:hover:border-[#64AAFF]/40'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md mt-0.5 flex items-center justify-center shrink-0 border transition-colors ${
                        selected
                          ? 'bg-[#0066DD] dark:bg-[#0A84FF] border-[#0066DD] dark:border-[#0A84FF] text-white dark:text-[#101113]'
                          : 'border-black/20 dark:border-white/20 bg-white dark:bg-[#1A1B1E]'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="type-h4 text-[#17181B] dark:text-[#F5F5F7] mb-1">
                        {option.label[language]}
                      </div>
                      <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                        {option.description[language]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {stepError && (
              <p
                role="alert"
                className="text-sm font-medium text-red-600 dark:text-red-400 mb-4"
              >
                {stepError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
                {selectedNeeds.length > 0
                  ? language === 'el'
                    ? `${selectedNeeds.length} επιλεγμένα`
                    : `${selectedNeeds.length} selected`
                  : language === 'el'
                  ? 'Επιλέξτε όσα ταιριάζουν'
                  : 'Select all that apply'}
              </span>
              <GlassButton
                type="button"
                variant="primary"
                size="md"
                onClick={handleNextFromStep1}
              >
                <span>
                  {language === 'el'
                    ? 'Συνέχεια στις Προτεραιότητες'
                    : 'Continue to Priorities'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>
        )}

        {/* Step 2: Priorities Selection */}
        {step === 2 && (
          <div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] mb-6">
              {language === 'el'
                ? 'Επιλέξτε τις προτεραιότητες που έχουν μεγαλύτερη σημασία για αυτό το έργο. Οι προτεινόμενες προτεραιότητες βασίζονται στις επιλογές σας από το Βήμα 1.'
                : 'Select the priorities that matter most right now. Highlighted priorities are tailored to your Step 1 selections.'}
            </p>

            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6"
              role="group"
              aria-label={
                language === 'el'
                  ? 'Τι έχει μεγαλύτερη σημασία'
                  : 'What matters most'
              }
            >
              {orderedPriorityOptions.map((option) => {
                const selected = selectedPriorities.includes(option.id);
                const isSuggested = suggestedPriorities.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => togglePriority(option.id)}
                    className={`text-left p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                      selected
                        ? 'bg-[#0066DD]/[0.07] dark:bg-[#0A84FF]/[0.12] border-[#0066DD] dark:border-[#64AAFF] shadow-xs'
                        : 'bg-[#F7F7F8]/80 dark:bg-[#101113]/80 border-black/[0.08] dark:border-white/[0.10] hover:border-[#0066DD]/40 dark:hover:border-[#64AAFF]/40'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md mt-0.5 flex items-center justify-center shrink-0 border transition-colors ${
                        selected
                          ? 'bg-[#0066DD] dark:bg-[#0A84FF] border-[#0066DD] dark:border-[#0A84FF] text-white dark:text-[#101113]'
                          : 'border-black/20 dark:border-white/20 bg-white dark:bg-[#1A1B1E]'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="type-h4 text-[#17181B] dark:text-[#F5F5F7]">
                          {option.label[language]}
                        </span>
                        {isSuggested && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#0066DD]/15 dark:bg-[#0A84FF]/20 text-[#0066DD] dark:text-[#64AAFF]">
                            {language === 'el'
                              ? 'Προτεινόμενο'
                              : 'Recommended Fit'}
                          </span>
                        )}
                      </div>
                      <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                        {option.description[language]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {stepError && (
              <p
                role="alert"
                className="text-sm font-medium text-red-600 dark:text-red-400 mb-4"
              >
                {stepError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <GlassButton
                type="button"
                variant="glass"
                size="md"
                onClick={() => {
                  setStepError(null);
                  setStep(1);
                }}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{language === 'el' ? 'Πίσω' : 'Back'}</span>
              </GlassButton>

              <GlassButton
                type="button"
                variant="primary"
                size="md"
                onClick={handleNextFromStep2}
              >
                <span>
                  {language === 'el'
                    ? 'Δείτε τις Προτάσεις'
                    : 'See Recommendations'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>
        )}

        {/* Step 3: Recommendations & Portfolio Matching */}
        {step === 3 && (
          <div className="space-y-8">
            {/* Personalized Explanation Banner */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0066DD]/[0.06] dark:bg-[#0A84FF]/[0.10] border border-[#0066DD]/25 dark:border-[#64AAFF]/30">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#0066DD] dark:text-[#64AAFF] shrink-0 mt-0.5" />
                <div>
                  <p className="type-body text-[#17181B] dark:text-[#F5F5F7] font-medium">
                    {recommendation.explanation[language]}
                  </p>
                  <p className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] mt-2">
                    {language === 'el'
                      ? 'Σημείωση: Αυτός ο οδηγός προσφέρει μια αρχική πρόταση κατεύθυνσης και δεν αποτελεί αυτοματοποιημένη οικονομική προσφορά.'
                      : 'Note: This guide provides an initial service recommendation and is not an automated commercial quote.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Primary + Complementary Services */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Primary Recommended Service */}
              <div className="lg:col-span-7 p-6 sm:p-7 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border-2 border-[#0066DD]/40 dark:border-[#64AAFF]/45 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113]">
                      {language === 'el'
                        ? 'Κύρια Προτεινόμενη Υπηρεσία'
                        : 'Primary Recommended Service'}
                    </span>
                  </div>
                  <h4 className="type-h3 text-[#17181B] dark:text-[#F5F5F7] mb-1">
                    {recommendation.primaryService.title[language]}
                  </h4>
                  <p className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] mb-3">
                    {recommendation.primaryService.subtitle[language]}
                  </p>
                  <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] mb-5">
                    {recommendation.primaryService.description[language]}
                  </p>
                </div>

                <div>
                  <div className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2.5">
                    {language === 'el' ? 'Κύρια Παραδοτέα' : 'Key Capabilities'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recommendation.primaryService.capabilities[language]
                      .slice(0, 5)
                      .map((cap) => (
                        <span
                          key={cap}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] text-[#17181B] dark:text-[#F5F5F7]"
                        >
                          {cap}
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              {/* Complementary Services */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#0066DD] dark:text-[#64AAFF]" />
                  <span>
                    {language === 'el'
                      ? 'Συμπληρωματικές Υπηρεσίες'
                      : 'Complementary Services'}
                  </span>
                </div>

                {recommendation.complementaryServices.length > 0 ? (
                  recommendation.complementaryServices.map((comp) => (
                    <div
                      key={comp.serviceId}
                      className="p-5 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] flex-1 flex flex-col justify-between"
                    >
                      <div>
                        <h5 className="type-h4 text-[#17181B] dark:text-[#F5F5F7] mb-1">
                          {comp.title[language]}
                        </h5>
                        <p className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] mb-2">
                          {comp.subtitle[language]}
                        </p>
                        <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                          {comp.description[language]}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-5 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] flex-1 flex items-center">
                    <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                      {language === 'el'
                        ? 'Η κύρια υπηρεσία καλύπτει πλήρως τις επιλογές σας. Μπορείτε να προσθέσετε επιπλέον υπηρεσίες στο επόμενο βήμα.'
                        : 'Your primary service directly covers your selections. You can still add or adjust services in the inquiry step.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Relevant Published Portfolio Projects */}
            {recommendation.recommendedProjects.length > 0 && (
              <div>
                <div className="mb-4">
                  <h4 className="type-h4 text-[#17181B] dark:text-[#F5F5F7]">
                    {language === 'el'
                      ? 'Σχετικά Έργα από το Portfolio μας'
                      : 'Relevant Portfolio Projects'}
                  </h4>
                  <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
                    {language === 'el'
                      ? 'Επιλεγμένα δημοσιευμένα έργα της Rainbyte Studio που σχετίζονται με τις ανάγκες σας.'
                      : 'Verified Rainbyte Studio work matching your recommended service direction.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendation.recommendedProjects.map((project) => {
                    const catLabel =
                      language === 'el' && project.el
                        ? project.el.categoryLabel
                        : project.categoryLabel;
                    const summaryText =
                      language === 'el' && project.el
                        ? project.el.subtitle
                        : project.subtitle;

                    return (
                      <div
                        key={project.id}
                        className="rounded-2xl overflow-hidden flex flex-col justify-between bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10]"
                      >
                        <div>
                          <div className="aspect-16/10 bg-[#EFEFF2] dark:bg-[#141518] overflow-hidden relative">
                            {project.coverImage ? (
                              <img
                                src={project.coverImage}
                                alt={project.title}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ProjectMediaArt project={project} variant="card" />
                            )}
                          </div>
                          <div className="p-4">
                            <span className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] block mb-1">
                              {catLabel}
                            </span>
                            <h5 className="type-h4 text-[#17181B] dark:text-[#F5F5F7] mb-1">
                              {project.title}
                            </h5>
                            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] line-clamp-2">
                              {summaryText}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                          {onViewProject && (
                            <button
                              type="button"
                              onClick={() => onViewProject(project.id)}
                              className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <span>
                                {language === 'el'
                                  ? 'Προβολή Έργου'
                                  : 'View Case Study'}
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              handleStartSimilarFromRecommendedProject(
                                project.id
                              )
                            }
                            className="ml-auto type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>
                              {language === 'el'
                                ? 'Παρόμοιο Έργο'
                                : 'Start a Similar Project'}
                            </span>
                            <ArrowRight className="w-3 h-3 shrink-0" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-black/[0.08] dark:border-white/[0.10]">
              <div className="flex flex-wrap items-center gap-3">
                <GlassButton
                  type="button"
                  variant="glass"
                  size="sm"
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>
                    {language === 'el'
                      ? 'Επεξεργασία Επιλογών'
                      : 'Adjust Priorities'}
                  </span>
                </GlassButton>
                <button
                  type="button"
                  onClick={handleReset}
                  className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] inline-flex items-center gap-1.5 px-2 py-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {language === 'el' ? 'Από την αρχή' : 'Start Over'}
                  </span>
                </button>
              </div>

              <GlassButton
                type="button"
                variant="primary"
                size="lg"
                onClick={handleStartProjectWithRecommendations}
              >
                <span>
                  {language === 'el'
                    ? 'Ξεκινήστε Έργο με Αυτές τις Υπηρεσίες'
                    : 'Start a Project with These Services'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>
        )}
      </GlassPanel>
    </div>
  );
};
