import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { localizePath } from '../seo/locale';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Compass,
  Edit3,
  FolderOpen,
  Mail,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CONTACT_EMAILS, PUBLISHED_PROJECTS } from '../data/projects';
import { ProjectThumbnail } from './ProjectThumbnail';
import {
  BudgetRangeId,
  InquiryLaunchContext,
  InquiryServiceSelectionId,
  InquirySubmissionResponse,
  ProjectOriginType,
  SmartInquiryDraftState,
  TimelineOptionId,
} from '../types/inquiry';
import {
  CONSENT_VERSION,
  INQUIRY_BUDGET_OPTIONS,
  INQUIRY_SERVICE_OPTIONS,
  INQUIRY_TIMELINE_OPTIONS,
  PROJECT_ORIGIN_OPTIONS,
  validateStep1Services,
  validateStep2Details,
  validateStep3BudgetTimeline,
  validateStep4Contact,
} from '../utils/inquiryValidation';
import {
  formatInquirySummaryText,
  submitProjectInquiry,
} from '../utils/inquirySubmission';
import { getServicesForProject } from '../utils/serviceMatching';
import { GlassButton, GlassPanel } from './glass';

const SESSION_STORAGE_KEY = 'rainbyte_inquiry_non_pii_draft_v1';

interface NonPiiSessionDraft {
  selectedServices: InquiryServiceSelectionId[];
  referenceProjectId?: string;
  projectOrigin?: ProjectOriginType;
  budgetRange?: BudgetRangeId;
  timeline?: TimelineOptionId;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `inq-${crypto.randomUUID()}`;
  }
  return `inq-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

interface ProjectInquiryWizardProps {
  launchContext?: InquiryLaunchContext | null;
  onSwitchToFinder?: () => void;
}

export const ProjectInquiryWizard: React.FC<ProjectInquiryWizardProps> = ({
  launchContext,
  onSwitchToFinder,
}) => {
  const { language } = useLanguage();
  const baseId = useId();
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const initialSetup = useMemo(() => {
    let savedDraft: NonPiiSessionDraft | null = null;
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        savedDraft = JSON.parse(raw) as NonPiiSessionDraft;
      }
    } catch {
      savedDraft = null;
    }

    const validRefId =
      launchContext?.referenceProjectId &&
      PUBLISHED_PROJECTS.some((p) => p.id === launchContext.referenceProjectId)
        ? launchContext.referenceProjectId
        : savedDraft?.referenceProjectId &&
          PUBLISHED_PROJECTS.some((p) => p.id === savedDraft?.referenceProjectId)
        ? savedDraft.referenceProjectId
        : undefined;

    let initialServices: InquiryServiceSelectionId[] = [];
    if (
      launchContext?.preselectedServices &&
      launchContext.preselectedServices.length > 0
    ) {
      initialServices = launchContext.preselectedServices;
    } else if (validRefId) {
      const refProj = PUBLISHED_PROJECTS.find((p) => p.id === validRefId);
      if (refProj) {
        initialServices = getServicesForProject(refProj);
      }
    } else if (
      savedDraft?.selectedServices &&
      savedDraft.selectedServices.length > 0
    ) {
      initialServices = savedDraft.selectedServices;
    }

    const shouldSkipStep1 =
      Boolean(launchContext?.skipStep1IfPreselected) &&
      initialServices.length > 0;

    return {
      initialStep: (shouldSkipStep1 ? 2 : 1) as 1 | 2 | 3 | 4 | 5,
      initialServices,
      validRefId,
      savedDraft,
    };
  }, [launchContext]);

  const [draft, setDraft] = useState<SmartInquiryDraftState>(() => ({
    currentStep: initialSetup.initialStep,
    source: launchContext?.source || 'direct-contact',
    selectedServices: initialSetup.initialServices,
    serviceFinderAnswers: launchContext?.serviceFinderAnswers,
    referenceProjectId: initialSetup.validRefId,
    projectDescription: '',
    referenceUrl: '',
    desiredOutcomes: '',
    projectOrigin: initialSetup.savedDraft?.projectOrigin,
    budgetRange: initialSetup.savedDraft?.budgetRange,
    timeline: initialSetup.savedDraft?.timeline,
    contactName: '',
    contactEmail: '',
    company: '',
    phone: '',
    privacyConsentAccepted: false,
    marketingConsentAccepted: false,
    websiteHoneypot: '',
  }));

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    createIdempotencyKey()
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Email route shown with a submission error, so a failed online submission
  // never leaves the visitor without a way to reach the studio.
  const [failureMailtoUrl, setFailureMailtoUrl] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<InquirySubmissionResponse | null>(null);
  const [showProjectPicker, setShowProjectPicker] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!launchContext) return;

    const validRefId =
      launchContext.referenceProjectId &&
      PUBLISHED_PROJECTS.some((p) => p.id === launchContext.referenceProjectId)
        ? launchContext.referenceProjectId
        : undefined;

    let nextServices = launchContext.preselectedServices || [];
    if (nextServices.length === 0 && validRefId) {
      const refProj = PUBLISHED_PROJECTS.find((p) => p.id === validRefId);
      if (refProj) {
        nextServices = getServicesForProject(refProj);
      }
    }

    setDraft((prev) => {
      const mergedServices =
        nextServices.length > 0 ? nextServices : prev.selectedServices;
      const nextStep =
        launchContext.skipStep1IfPreselected && mergedServices.length > 0
          ? 2
          : 1;
      return {
        ...prev,
        currentStep: nextStep,
        source: launchContext.source || prev.source,
        selectedServices: mergedServices,
        serviceFinderAnswers:
          launchContext.serviceFinderAnswers || prev.serviceFinderAnswers,
        referenceProjectId: validRefId ?? prev.referenceProjectId,
      };
    });
    setErrors({});
    setSubmissionResult(null);
  }, [launchContext]);

  useEffect(() => {
    try {
      const nonPii: NonPiiSessionDraft = {
        selectedServices: draft.selectedServices,
        referenceProjectId: draft.referenceProjectId,
        projectOrigin: draft.projectOrigin,
        budgetRange: draft.budgetRange,
        timeline: draft.timeline,
      };
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nonPii));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    draft.selectedServices,
    draft.referenceProjectId,
    draft.projectOrigin,
    draft.budgetRange,
    draft.timeline,
  ]);

  const referenceProject = useMemo(
    () =>
      draft.referenceProjectId
        ? PUBLISHED_PROJECTS.find((p) => p.id === draft.referenceProjectId)
        : undefined,
    [draft.referenceProjectId]
  );

  const goToStep = (targetStep: 1 | 2 | 3 | 4 | 5) => {
    setErrors({});
    setDraft((prev) => ({ ...prev, currentStep: targetStep }));
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  };

  const toggleService = (id: InquiryServiceSelectionId) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next.selectedServices;
      return next;
    });
    setDraft((prev) => ({
      ...prev,
      selectedServices: prev.selectedServices.includes(id)
        ? prev.selectedServices.filter((s) => s !== id)
        : [...prev.selectedServices, id],
    }));
  };

  const handleContinueFromStep1 = () => {
    const res = validateStep1Services(draft.selectedServices);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    goToStep(2);
  };

  const handleContinueFromStep2 = () => {
    const res = validateStep2Details({
      projectDescription: draft.projectDescription,
      referenceUrl: draft.referenceUrl,
      desiredOutcomes: draft.desiredOutcomes,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    goToStep(3);
  };

  const handleContinueFromStep3 = () => {
    const res = validateStep3BudgetTimeline({
      budgetRange: draft.budgetRange,
      timeline: draft.timeline,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    goToStep(4);
  };

  const handleContinueFromStep4 = () => {
    const res = validateStep4Contact({
      contactName: draft.contactName,
      contactEmail: draft.contactEmail,
      company: draft.company,
      phone: draft.phone,
      privacyConsentAccepted: draft.privacyConsentAccepted,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    goToStep(5);
  };

  const handleSelectReferenceProject = (projectId: string) => {
    const proj = PUBLISHED_PROJECTS.find((p) => p.id === projectId);
    if (!proj) return;
    const projServices = getServicesForProject(proj);
    setDraft((prev) => ({
      ...prev,
      referenceProjectId: proj.id,
      selectedServices: Array.from(
        new Set([...prev.selectedServices, ...projServices])
      ),
    }));
    setShowProjectPicker(false);
  };

  const handleRemoveReferenceProject = () => {
    setDraft((prev) => ({
      ...prev,
      referenceProjectId: undefined,
    }));
  };

  const handleResetInquiry = () => {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setIdempotencyKey(createIdempotencyKey());
    setErrors({});
    setFailureMailtoUrl(undefined);
    setSubmissionResult(null);
    setDraft({
      currentStep: 1,
      source: 'direct-contact',
      selectedServices: [],
      serviceFinderAnswers: undefined,
      referenceProjectId: undefined,
      projectDescription: '',
      referenceUrl: '',
      desiredOutcomes: '',
      projectOrigin: undefined,
      budgetRange: undefined,
      timeline: undefined,
      contactName: '',
      contactEmail: '',
      company: '',
      phone: '',
      privacyConsentAccepted: false,
      marketingConsentAccepted: false,
      websiteHoneypot: '',
    });
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrors({});
    setFailureMailtoUrl(undefined);
    setIsSubmitting(true);

    try {
      const response = await submitProjectInquiry({
        idempotencyKey,
        source: draft.source,
        selectedServices: draft.selectedServices,
        serviceFinderAnswers: draft.serviceFinderAnswers,
        referenceProjectId: draft.referenceProjectId,
        projectDescription: draft.projectDescription,
        referenceUrl: draft.referenceUrl || undefined,
        desiredOutcomes: draft.desiredOutcomes || undefined,
        projectOrigin: draft.projectOrigin,
        budgetRange: draft.budgetRange,
        timeline: draft.timeline,
        contactName: draft.contactName,
        contactEmail: draft.contactEmail,
        company: draft.company || undefined,
        phone: draft.phone || undefined,
        consentVersion: CONSENT_VERSION,
        language,
        privacyConsentAccepted: draft.privacyConsentAccepted,
        marketingConsentAccepted: draft.marketingConsentAccepted,
        websiteHoneypot: draft.websiteHoneypot || undefined,
      });

      // Saved but delivery failed (HTTP 502): show the confirmation screen with
      // the reference and the prefilled email fallback.
      if (!response.ok && response.deliveryStatus === 'failed' && response.inquiryId && response.fallbackMailtoUrl) {
        try {
          sessionStorage.removeItem(SESSION_STORAGE_KEY);
        } catch {
          // Ignore
        }
        setSubmissionResult(response);
        return;
      }

      if (!response.ok && response.errors) {
        setErrors({
          ...response.errors,
          form: response.errors.general || (language === 'el'
            ? 'Ελέγξτε τα στοιχεία του αιτήματος.'
            : 'Please review the inquiry details.'),
        });
        return;
      }

      if (!response.ok) {
        if (response.fallbackMailtoUrl) {
          // Receipt not confirmed (HTTP 503): retry is safe, email is the alternative.
          setFailureMailtoUrl(response.fallbackMailtoUrl);
          setErrors({
            form:
              language === 'el'
                ? 'Δεν μπορέσαμε να επιβεβαιώσουμε τη λήψη του αιτήματος. Δοκιμάστε ξανά ή στείλτε το με email.'
                : 'We could not confirm receipt of your inquiry. Please try again or send it by email.',
          });
          return;
        }
        setErrors({
          form:
            response.message ||
            (language === 'el'
              ? 'Παρουσιάστηκε σφάλμα κατά την υποβολή.'
              : 'An error occurred while submitting your inquiry.'),
        });
        return;
      }

      try {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {
        // Ignore
      }

      setSubmissionResult(response);
    } catch {
      setFailureMailtoUrl(`mailto:${CONTACT_EMAILS.general}`);
      setErrors({
        form:
          language === 'el'
            ? 'Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή. Δοκιμάστε ξανά ή γράψτε μας με email.'
            : 'Unable to reach the server. Please try again or email us.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!submissionResult?.record) return;
    try {
      const text = formatInquirySummaryText(submissionResult.record);
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const stepLabels = [
    {
      step: 1 as const,
      label: { en: 'Services', el: 'Υπηρεσίες' },
      title: {
        en: 'Step 1 — What can we help you build?',
        el: 'Βήμα 1 — Τι μπορούμε να δημιουργήσουμε μαζί;',
      },
    },
    {
      step: 2 as const,
      label: { en: 'Project Details', el: 'Λεπτομέρειες' },
      title: {
        en: 'Step 2 — Tell us about your project',
        el: 'Βήμα 2 — Πείτε μας για το έργο σας',
      },
    },
    {
      step: 3 as const,
      label: { en: 'Budget & Timeline', el: 'Προϋπολογισμός & Χρόνος' },
      title: {
        en: 'Step 3 — Budget & Timeline (Optional)',
        el: 'Βήμα 3 — Προϋπολογισμός & Χρονοδιάγραμμα (Προαιρετικό)',
      },
    },
    {
      step: 4 as const,
      label: { en: 'Contact Info', el: 'Στοιχεία Επικοινωνίας' },
      title: {
        en: 'Step 4 — Your Contact Details',
        el: 'Βήμα 4 — Τα Στοιχεία Επικοινωνίας σας',
      },
    },
    {
      step: 5 as const,
      label: { en: 'Review & Submit', el: 'Επισκόπηση & Υποβολή' },
      title: {
        en: 'Step 5 — Review & Submit Inquiry',
        el: 'Βήμα 5 — Επισκόπηση & Υποβολή Αιτήματος',
      },
    },
  ];

  // Post-Submission Confirmation View
  if (submissionResult) {
    const isQueued = submissionResult.deliveryStatus === 'queued';
    const isDeliveryFailed = submissionResult.deliveryStatus === 'failed';
    const isUnconfigured = submissionResult.deliveryStatus === 'unconfigured';
    const isAutoDelivered =
      submissionResult.delivered &&
      submissionResult.deliveryStatus === 'delivered';

    return (
      <div role="status" aria-live="polite">
        <GlassPanel variant="surface" padding="lg" rounded="3xl">
          <div className="flex items-start gap-4 mb-6">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                isAutoDelivered
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                  : 'bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 text-[#0066DD] dark:text-[#64AAFF] border-[#0066DD]/25 dark:border-[#64AAFF]/30'
              }`}
            >
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="type-eyebrow text-[#0066DD] dark:text-[#64AAFF] block mb-1">
                {language === 'el'
                  ? `Κωδικός Αιτήματος: ${submissionResult.inquiryId}`
                  : `Inquiry Reference: ${submissionResult.inquiryId}`}
              </span>
              <h2 className="type-h2 text-[#17181B] dark:text-[#F5F5F7]">
                {isAutoDelivered
                  ? language === 'el'
                    ? 'Ευχαριστούμε που επικοινωνήσατε μαζί μας. Το αίτημά σας παρελήφθη.'
                    : 'Thanks for reaching out. Your project inquiry has been received.'
                  : isQueued
                  ? (language === 'el' ? 'Το αίτημά σας αποθηκεύτηκε' : 'Inquiry saved for delivery')
                  : isDeliveryFailed
                  ? (language === 'el' ? 'Στείλτε το αίτημά σας και με email' : 'Please also send your inquiry by email')
                  : language === 'el'
                  ? 'Το αίτημά σας είναι έτοιμο για αποστολή'
                  : 'Your Project Inquiry Is Ready to Send'}
              </h2>
            </div>
          </div>

          <p className="type-body text-[#5A5D65] dark:text-[#A1A4AE] mb-6">
            {isAutoDelivered
              ? language === 'el'
                ? `Η ομάδα μας έλαβε τις λεπτομέρειες του έργου σας και θα σας απαντήσει εντός 1–2 εργάσιμων ημερών.`
                : `Our team has received your project brief and will respond within 1–2 business days.`
              : isQueued
              ? (language === 'el'
                ? 'Το αίτημά σας έχει αποθηκευτεί και θα προωθηθεί αυτόματα στην ομάδα μας.'
                : 'Your inquiry is saved and will be forwarded automatically. You can keep the reference above.')
              : isDeliveryFailed
              ? (language === 'el'
                ? 'Το αίτημά σας αποθηκεύτηκε, αλλά δεν μπορέσαμε να επιβεβαιώσουμε ότι έφτασε στην ομάδα μας. Για να είστε σίγουροι ότι θα το λάβουμε, στείλτε το και με email με το παρακάτω κουμπί. Το μήνυμα είναι ήδη συμπληρωμένο με τον κωδικό σας.'
                : 'Your inquiry is saved, but we could not confirm that it reached our team. To be sure we receive it, please also send it by email with the button below. The message is already filled in with your reference.')
              : isUnconfigured
              ? (language === 'el'
                ? 'Η online αποστολή δεν είναι διαθέσιμη αυτή τη στιγμή. Στείλτε το αίτημά σας με email με το παρακάτω κουμπί.'
                : 'Online delivery is unavailable right now. Please send your inquiry by email with the button below.')
              : submissionResult.message}
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-8">
            {submissionResult.fallbackMailtoUrl && (
              <a
                href={submissionResult.fallbackMailtoUrl}
                className="type-button min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0066DD] text-white hover:bg-[#0055B8] dark:bg-[#0A84FF] dark:text-[#101113] dark:hover:bg-[#3399FF] text-sm transition-colors shadow-xs"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>
                  {isAutoDelivered
                    ? language === 'el'
                      ? `Αποστολή Αντιγράφου (${CONTACT_EMAILS.general})`
                      : `Open Copy in Email Client (${CONTACT_EMAILS.general})`
                    : language === 'el'
                    ? `Αποστολή μέσω Email (${CONTACT_EMAILS.general})`
                    : `Send via Email (${CONTACT_EMAILS.general})`}
                </span>
              </a>
            )}

            <GlassButton
              type="button"
              variant="glass"
              size="md"
              onClick={handleCopySummary}
            >
              <ClipboardCopy className="w-4 h-4 shrink-0" />
              <span>
                {copiedSummary
                  ? language === 'el'
                    ? 'Αντιγράφηκε!'
                    : 'Copied Summary!'
                  : language === 'el'
                  ? 'Αντιγραφή Σύνοψης Αιτήματος'
                  : 'Copy Inquiry Summary'}
              </span>
            </GlassButton>

            <button
              type="button"
              onClick={handleResetInquiry}
              className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] inline-flex items-center gap-1.5 px-3 py-2 ml-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>
                {language === 'el' ? 'Νέο Αίτημα Έργου' : 'Start Another Inquiry'}
              </span>
            </button>
          </div>

          {submissionResult.record && (
            <div className="p-5 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10]">
              <div className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2">
                {language === 'el'
                  ? 'Σύνοψη Αιτήματος Έργου'
                  : 'Structured Inquiry Summary'}
              </div>
              <pre className="text-xs text-[#5A5D65] dark:text-[#A1A4AE] whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
                {formatInquirySummaryText(submissionResult.record)}
              </pre>
            </div>
          )}
        </GlassPanel>
      </div>
    );
  }

  const currentStepMeta =
    stepLabels.find((s) => s.step === draft.currentStep) || stepLabels[0];

  const refProjCategoryLabel =
    referenceProject && language === 'el' && referenceProject.el
      ? referenceProject.el.categoryLabel
      : referenceProject?.categoryLabel;

  return (
    <GlassPanel variant="surface" padding="lg" rounded="3xl">
      {/* Top Wizard Header & Stepper */}
      <div className="pb-6 mb-6 border-b border-black/[0.08] dark:border-white/[0.10]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <span className="type-eyebrow text-[#0066DD] dark:text-[#64AAFF] block mb-1">
              {language === 'el'
                ? `Έξυπνη Φόρμα Έργου • Βήμα ${draft.currentStep} από 5`
                : `Smart Project Inquiry • Step ${draft.currentStep} of 5`}
            </span>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              className="type-h3 text-[#17181B] dark:text-[#F5F5F7] focus:outline-none"
            >
              {currentStepMeta.title[language]}
            </h2>
          </div>

          {onSwitchToFinder && draft.currentStep === 1 && (
            <button
              type="button"
              onClick={onSwitchToFinder}
              className="inline-flex items-center gap-1.5 type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline shrink-0 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>
                {language === 'el'
                  ? 'Δεν είστε σίγουροι; Δοκιμάστε τον Οδηγό Υπηρεσιών'
                  : 'Not sure what fits? Use the Service Finder'}
              </span>
            </button>
          )}
        </div>

        {/* Accessible 5-Step Progress Bar */}
        <nav
          aria-label={
            language === 'el' ? 'Πρόοδος φόρμας έργου' : 'Project inquiry steps'
          }
          className="grid grid-cols-5 gap-1.5 sm:gap-2"
        >
          {stepLabels.map((s) => {
            const isCurrent = draft.currentStep === s.step;
            const isCompleted = draft.currentStep > s.step;
            return (
              <button
                key={s.step}
                type="button"
                disabled={s.step > draft.currentStep}
                onClick={() => {
                  if (s.step < draft.currentStep) {
                    goToStep(s.step);
                  }
                }}
                aria-current={isCurrent ? 'step' : undefined}
                className={`text-left p-2 sm:p-2.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 border-[#0066DD] dark:border-[#64AAFF] text-[#17181B] dark:text-[#F5F5F7]'
                    : isCompleted
                    ? 'bg-[#F7F7F8] dark:bg-[#101113] border-[#0066DD]/30 dark:border-[#64AAFF]/30 text-[#5A5D65] dark:text-[#A1A4AE] hover:border-[#0066DD] cursor-pointer'
                    : 'bg-[#F7F7F8]/60 dark:bg-[#101113]/60 border-black/[0.06] dark:border-white/[0.08] text-[#5A5D65] dark:text-[#A1A4AE] opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0066DD] dark:text-[#64AAFF]">
                    0{s.step}
                  </span>
                  {isCompleted && (
                    <Check className="w-3 h-3 text-[#0066DD] dark:text-[#64AAFF]" />
                  )}
                </div>
                <div className="text-[11px] sm:text-xs font-semibold truncate">
                  {s.label[language]}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contextual Preselected Services Banner when starting on Step 2+ */}
      {draft.currentStep > 1 && draft.selectedServices.length > 0 && (
        <div className="mb-6 p-3.5 sm:p-4 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] mr-1">
              {language === 'el' ? 'Επιλεγμένες Υπηρεσίες:' : 'Selected Services:'}
            </span>
            {draft.selectedServices.map((srvId) => {
              const opt = INQUIRY_SERVICE_OPTIONS.find((o) => o.id === srvId);
              return (
                <span
                  key={srvId}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] text-[#17181B] dark:text-[#F5F5F7]"
                >
                  {opt ? opt.label[language] : srvId}
                </span>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => goToStep(1)}
            className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Edit3 className="w-3 h-3 shrink-0" />
            <span>{language === 'el' ? 'Αλλαγή' : 'Edit Services'}</span>
          </button>
        </div>
      )}

      {/* Contextual Portfolio Reference Project Card */}
      {referenceProject && (
        <div className="mb-6 p-4 rounded-2xl bg-[#0066DD]/[0.06] dark:bg-[#0A84FF]/[0.10] border border-[#0066DD]/25 dark:border-[#64AAFF]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <ProjectThumbnail
              project={referenceProject}
              className="w-14 h-10 rounded-lg border border-black/[0.08] dark:border-white/[0.10] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
                <span className="type-eyebrow text-[#0066DD] dark:text-[#64AAFF]">
                  {language === 'el'
                    ? 'Έργο Αναφοράς από το Portfolio'
                    : 'Reference Portfolio Project'}
                </span>
              </div>
              <div className="type-h4 text-[#17181B] dark:text-[#F5F5F7] truncate">
                {referenceProject.title}{' '}
                <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] font-normal">
                  ({refProjCategoryLabel})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => setShowProjectPicker((prev) => !prev)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
            >
              {language === 'el' ? 'Αλλαγή Έργου' : 'Change Project'}
            </button>
            <button
              type="button"
              onClick={handleRemoveReferenceProject}
              aria-label={
                language === 'el'
                  ? 'Αφαίρεση έργου αναφοράς'
                  : 'Remove reference project'
              }
              className="p-1.5 rounded-lg bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] text-[#5A5D65] dark:text-[#A1A4AE] hover:text-red-500 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Optional Reference Project Picker Drawer */}
      {showProjectPicker && (
        <div className="mb-6 p-4 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10]">
          <div className="flex items-center justify-between mb-3">
            <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
              {language === 'el'
                ? 'Επιλέξτε Δημοσιευμένο Έργο Αναφοράς'
                : 'Select a Published Portfolio Project as Reference'}
            </span>
            <button
              type="button"
              onClick={() => setShowProjectPicker(false)}
              className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] cursor-pointer"
            >
              {language === 'el' ? 'Κλείσιμο' : 'Close'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
            {PUBLISHED_PROJECTS.map((proj) => {
              const isSelected = draft.referenceProjectId === proj.id;
              const catLabel =
                language === 'el' && proj.el
                  ? proj.el.categoryLabel
                  : proj.categoryLabel;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => handleSelectReferenceProject(proj.id)}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 border-[#0066DD] dark:border-[#64AAFF]'
                      : 'bg-white dark:bg-[#1A1B1E] border-black/[0.08] dark:border-white/[0.10] hover:border-[#0066DD]/40'
                  }`}
                >
                  <ProjectThumbnail
                    project={proj}
                    className="w-10 h-8 rounded shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#17181B] dark:text-[#F5F5F7] truncate">
                      {proj.title}
                    </div>
                    <div className="text-[10px] text-[#5A5D65] dark:text-[#A1A4AE] truncate">
                      {catLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Form Wrapper */}
      <form onSubmit={handleSubmitInquiry} noValidate>
        {/* Hidden Honeypot Input for Bot Mitigation */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={`${baseId}-website-hp`}>Leave this field empty</label>
          <input
            id={`${baseId}-website-hp`}
            type="text"
            name="websiteHoneypot"
            tabIndex={-1}
            autoComplete="off"
            value={draft.websiteHoneypot || ''}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                websiteHoneypot: e.target.value,
              }))
            }
          />
        </div>

        {/* STEP 1: Project Type / Service Selection */}
        {draft.currentStep === 1 && (
          <div>
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE] mb-5">
              {language === 'el'
                ? 'Επιλέξτε μία ή περισσότερες υπηρεσίες που αντιστοιχούν στο έργο σας.'
                : 'Select one or more service areas that best describe your project.'}
            </p>

            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6"
              role="group"
              aria-label={
                language === 'el' ? 'Επιλογή υπηρεσιών' : 'Project type selection'
              }
            >
              {INQUIRY_SERVICE_OPTIONS.map((option) => {
                const selected = draft.selectedServices.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleService(option.id)}
                    className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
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
                      <div className="type-h4 text-[#17181B] dark:text-[#F5F5F7] mb-0.5">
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

            {!referenceProject && (
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => setShowProjectPicker((prev) => !prev)}
                  className="type-meta-category text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#0066DD] dark:hover:text-[#64AAFF] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {language === 'el'
                      ? 'Θέλετε να αναφέρετε κάποιο έργο από το Portfolio μας; Επιλέξτε έργο αναφοράς'
                      : 'Inspired by a project in our portfolio? Attach a reference project'}
                  </span>
                </button>
              </div>
            )}

            {errors.selectedServices && (
              <p
                role="alert"
                className="text-sm font-medium text-red-600 dark:text-red-400 mb-4 flex items-center gap-1.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errors.selectedServices}</span>
              </p>
            )}

            <div className="flex items-center justify-end pt-2">
              <GlassButton
                type="button"
                variant="primary"
                size="md"
                onClick={handleContinueFromStep1}
              >
                <span>
                  {language === 'el'
                    ? 'Συνέχεια στις Λεπτομέρειες Έργου'
                    : 'Continue to Project Details'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>
        )}

        {/* STEP 2: Project Details */}
        {draft.currentStep === 2 && (
          <div className="space-y-5">
            {/* Project Origin (Optional) */}
            <div>
              <label className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2">
                {language === 'el'
                  ? 'Στάδιο Έργου (Προαιρετικό)'
                  : 'Project Stage (Optional)'}
              </label>
              <div
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                role="group"
                aria-label={language === 'el' ? 'Στάδιο έργου' : 'Project stage'}
              >
                {PROJECT_ORIGIN_OPTIONS.map((origin) => {
                  const selected = draft.projectOrigin === origin.id;
                  return (
                    <button
                      key={origin.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          projectOrigin:
                            prev.projectOrigin === origin.id
                              ? undefined
                              : origin.id,
                        }))
                      }
                      className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 border-[#0066DD] dark:border-[#64AAFF] text-[#0066DD] dark:text-[#64AAFF]'
                          : 'bg-[#F7F7F8] dark:bg-[#101113] border-black/[0.08] dark:border-white/[0.10] text-[#5A5D65] dark:text-[#A1A4AE] hover:border-[#0066DD]/40'
                      }`}
                    >
                      {origin.label[language]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Project Description (Required) */}
            <div>
              <label
                htmlFor={`${baseId}-description`}
                className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2"
              >
                {language === 'el'
                  ? 'Περιγραφή Έργου *'
                  : 'Project Description *'}
              </label>
              <textarea
                id={`${baseId}-description`}
                rows={4}
                required
                aria-invalid={Boolean(errors.projectDescription)}
                aria-describedby={
                  errors.projectDescription
                    ? `${baseId}-description-error`
                    : undefined
                }
                value={draft.projectDescription}
                onChange={(e) => {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.projectDescription;
                    return next;
                  });
                  setDraft((prev) => ({
                    ...prev,
                    projectDescription: e.target.value,
                  }));
                }}
                placeholder={
                  language === 'el'
                    ? 'Περιγράψτε τι θέλετε να δημιουργήσετε, το κοινό σας και τους βασικούς σας στόχους...'
                    : 'Tell us what you are building, your audience, and the core problem you want to solve...'
                }
                className="w-full px-4 py-3.5 rounded-xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65]/65 dark:placeholder:text-[#A1A4AE]/55 focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all resize-y"
              />
              {errors.projectDescription && (
                <p
                  id={`${baseId}-description-error`}
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400 flex items-center gap-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.projectDescription}</span>
                </p>
              )}
            </div>

            {/* Desired Outcomes & Reference URL (Optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${baseId}-outcomes`}
                  className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2"
                >
                  {language === 'el'
                    ? 'Επιθυμητά Αποτελέσματα (Προαιρετικό)'
                    : 'Desired Outcomes (Optional)'}
                </label>
                <input
                  id={`${baseId}-outcomes`}
                  type="text"
                  value={draft.desiredOutcomes}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      desiredOutcomes: e.target.value,
                    }))
                  }
                  placeholder={
                    language === 'el'
                      ? 'π.χ. Περισσότερες πωλήσεις, ταχύτερη εμπειρία, rebranding'
                      : 'e.g. Higher conversions, faster UX, cohesive brand'
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65]/65 dark:placeholder:text-[#A1A4AE]/55 focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-ref-url`}
                  className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2"
                >
                  {language === 'el'
                    ? 'Υπάρχον Website ή URL Αναφοράς (Προαιρετικό)'
                    : 'Existing Website or Reference URL (Optional)'}
                </label>
                <input
                  id={`${baseId}-ref-url`}
                  type="url"
                  aria-invalid={Boolean(errors.referenceUrl)}
                  value={draft.referenceUrl}
                  onChange={(e) => {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.referenceUrl;
                      return next;
                    });
                    setDraft((prev) => ({
                      ...prev,
                      referenceUrl: e.target.value,
                    }));
                  }}
                  placeholder="https://example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65]/65 dark:placeholder:text-[#A1A4AE]/55 focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all"
                />
                {errors.referenceUrl && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.referenceUrl}
                  </p>
                )}
              </div>
            </div>

            {!referenceProject && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowProjectPicker((prev) => !prev)}
                  className="type-meta-category text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#0066DD] dark:hover:text-[#64AAFF] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {language === 'el'
                      ? 'Επισύναψη έργου αναφοράς από το Portfolio της Rainbyte'
                      : 'Attach a reference project from the Rainbyte Portfolio'}
                  </span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
              <GlassButton
                type="button"
                variant="glass"
                size="md"
                onClick={() => goToStep(1)}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{language === 'el' ? 'Πίσω' : 'Back'}</span>
              </GlassButton>

              <GlassButton
                type="button"
                variant="primary"
                size="md"
                onClick={handleContinueFromStep2}
              >
                <span>
                  {language === 'el'
                    ? 'Συνέχεια σε Προϋπολογισμό & Χρόνο'
                    : 'Continue to Budget & Timeline'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>
        )}

        {/* STEP 3: Budget & Timeline (Both Optional) */}
        {draft.currentStep === 3 && (
          <div className="space-y-6">
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
              {language === 'el'
                ? 'Και τα δύο πεδία είναι προαιρετικά. Οι κατηγορίες προϋπολογισμού μάς βοηθούν να προτείνουμε την κατάλληλη κλίμακα υλοποίησης και δεν αποτελούν αυτοματοποιημένη προσφορά.'
                : 'Both fields are optional. Sharing an indicative budget and timeline helps us tailor the right scope—these ranges are inquiry categories, not automated price quotes.'}
            </p>

            {/* Budget Options */}
            <div>
              <label className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2.5">
                {language === 'el'
                  ? 'Ενδεικτικός Προϋπολογισμός (Προαιρετικό)'
                  : 'Indicative Budget Range (Optional)'}
              </label>
              <div
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5"
                role="group"
                aria-label={
                  language === 'el'
                    ? 'Ενδεικτικός προϋπολογισμός'
                    : 'Indicative budget range'
                }
              >
                {INQUIRY_BUDGET_OPTIONS.map((b) => {
                  const selected = draft.budgetRange === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          budgetRange:
                            prev.budgetRange === b.id ? undefined : b.id,
                        }))
                      }
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 border-[#0066DD] dark:border-[#64AAFF] text-[#0066DD] dark:text-[#64AAFF]'
                          : 'bg-[#F7F7F8] dark:bg-[#101113] border-black/[0.08] dark:border-white/[0.10] text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/40'
                      }`}
                    >
                      {b.label[language]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Timeline Options */}
            <div>
              <label className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2.5">
                {language === 'el'
                  ? 'Επιθυμητό Χρονοδιάγραμμα (Προαιρετικό)'
                  : 'Estimated Timeline (Optional)'}
              </label>
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                role="group"
                aria-label={
                  language === 'el'
                    ? 'Επιθυμητό χρονοδιάγραμμα'
                    : 'Estimated timeline'
                }
              >
                {INQUIRY_TIMELINE_OPTIONS.map((t) => {
                  const selected = draft.timeline === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          timeline: prev.timeline === t.id ? undefined : t.id,
                        }))
                      }
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#0066DD]/10 dark:bg-[#0A84FF]/15 border-[#0066DD] dark:border-[#64AAFF] text-[#0066DD] dark:text-[#64AAFF]'
                          : 'bg-[#F7F7F8] dark:bg-[#101113] border-black/[0.08] dark:border-white/[0.10] text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/40'
                      }`}
                    >
                      {t.label[language]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
              <GlassButton
                type="button"
                variant="glass"
                size="md"
                onClick={() => goToStep(2)}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{language === 'el' ? 'Πίσω' : 'Back'}</span>
              </GlassButton>

              <GlassButton
                type="button"
                variant="primary"
                size="md"
                onClick={handleContinueFromStep3}
              >
                <span>
                  {language === 'el'
                    ? 'Συνέχεια στα Στοιχεία Επικοινωνίας'
                    : 'Continue to Contact Details'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>
        )}

        {/* STEP 4: Contact Information & Explicit Privacy Consent */}
        {draft.currentStep === 4 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${baseId}-name`}
                  className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2"
                >
                  {language === 'el' ? 'Ονοματεπώνυμο *' : 'Full Name *'}
                </label>
                <input
                  id={`${baseId}-name`}
                  type="text"
                  required
                  autoComplete="name"
                  aria-invalid={Boolean(errors.contactName)}
                  value={draft.contactName}
                  onChange={(e) => {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.contactName;
                      return next;
                    });
                    setDraft((prev) => ({
                      ...prev,
                      contactName: e.target.value,
                    }));
                  }}
                  placeholder={
                    language === 'el' ? 'π.χ. Μαρία Παπαδοπούλου' : 'Jane Doe'
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65]/65 dark:placeholder:text-[#A1A4AE]/55 focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all"
                />
                {errors.contactName && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.contactName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-email`}
                  className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2"
                >
                  {language === 'el' ? 'Διεύθυνση Email *' : 'Email Address *'}
                </label>
                <input
                  id={`${baseId}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  aria-invalid={Boolean(errors.contactEmail)}
                  value={draft.contactEmail}
                  onChange={(e) => {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.contactEmail;
                      return next;
                    });
                    setDraft((prev) => ({
                      ...prev,
                      contactEmail: e.target.value,
                    }));
                  }}
                  placeholder="jane@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65]/65 dark:placeholder:text-[#A1A4AE]/55 focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all"
                />
                {errors.contactEmail && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.contactEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${baseId}-company`}
                  className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2"
                >
                  {language === 'el'
                    ? 'Εταιρεία / Οργανισμός (Προαιρετικό)'
                    : 'Company / Organization (Optional)'}
                </label>
                <input
                  id={`${baseId}-company`}
                  type="text"
                  autoComplete="organization"
                  value={draft.company}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, company: e.target.value }))
                  }
                  placeholder={
                    language === 'el' ? 'Όνομα εταιρείας' : 'Company name'
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65]/65 dark:placeholder:text-[#A1A4AE]/55 focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-phone`}
                  className="block type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE] mb-2"
                >
                  {language === 'el'
                    ? 'Τηλέφωνο (Προαιρετικό)'
                    : 'Telephone Number (Optional)'}
                </label>
                <input
                  id={`${baseId}-phone`}
                  type="tel"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  value={draft.phone}
                  onChange={(e) => {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.phone;
                      return next;
                    });
                    setDraft((prev) => ({ ...prev, phone: e.target.value }));
                  }}
                  placeholder="+30 210 ..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] type-body-sm text-[#17181B] dark:text-[#F5F5F7] placeholder:text-[#5A5D65]/65 dark:placeholder:text-[#A1A4AE]/55 focus:outline-none focus:ring-2 focus:ring-[#0066DD] dark:focus:ring-[#64AAFF] transition-all"
                />
                {errors.phone && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Explicit GDPR / Privacy Consent Checkboxes (Never Prechecked) */}
            <div className="p-4 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10] space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.privacyConsentAccepted}
                  onChange={(e) => {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.privacyConsentAccepted;
                      return next;
                    });
                    setDraft((prev) => ({
                      ...prev,
                      privacyConsentAccepted: e.target.checked,
                    }));
                  }}
                  className="mt-1 w-4 h-4 rounded border-black/20 dark:border-white/20 text-[#0066DD] focus:ring-[#0066DD]"
                />
                <span className="type-body-sm text-[#17181B] dark:text-[#F5F5F7]">
                  {language === 'el'
                    ? `Συμφωνώ με την επεξεργασία των στοιχείων μου από τη Rainbyte Studio αποκλειστικά για την αξιολόγηση και απάντηση στο αίτημα έργου μου (${CONTACT_EMAILS.general}). *`
                    : `I consent to Rainbyte Studio processing my submitted details solely to review and respond to this project inquiry (${CONTACT_EMAILS.general}). *`}{' '}
                  <a
                    href={localizePath('/privacy', language)}
                    target="_blank"
                    rel="noopener"
                    className="underline underline-offset-4 decoration-1 text-[#0066DD] dark:text-[#64AAFF]"
                  >
                    {language === 'el' ? 'Πολιτική απορρήτου' : 'Privacy policy'}
                    <span className="sr-only">{language === 'el' ? ' (ανοίγει σε νέα καρτέλα)' : ' (opens in a new tab)'}</span>
                  </a>
                </span>
              </label>

              {errors.privacyConsentAccepted && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-600 dark:text-red-400 pl-7"
                >
                  {errors.privacyConsentAccepted}
                </p>
              )}

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.marketingConsentAccepted}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      marketingConsentAccepted: e.target.checked,
                    }))
                  }
                  className="mt-1 w-4 h-4 rounded border-black/20 dark:border-white/20 text-[#0066DD] focus:ring-[#0066DD]"
                />
                <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE]">
                  {language === 'el'
                    ? 'Προαιρετικό: Επιθυμώ να λαμβάνω περιστασιακά νέα και επιλεγμένα case studies από τη Rainbyte Studio.'
                    : 'Optional: I would like to receive occasional studio updates and selected case studies from Rainbyte Studio.'}
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
              <GlassButton
                type="button"
                variant="glass"
                size="md"
                onClick={() => goToStep(3)}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{language === 'el' ? 'Πίσω' : 'Back'}</span>
              </GlassButton>

              <GlassButton
                type="button"
                variant="primary"
                size="md"
                onClick={handleContinueFromStep4}
              >
                <span>
                  {language === 'el'
                    ? 'Επισκόπηση Αιτήματος'
                    : 'Review Inquiry'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </GlassButton>
            </div>
          </div>
        )}

        {/* STEP 5: Review & Submit */}
        {draft.currentStep === 5 && (
          <div className="space-y-5">
            <p className="type-body-sm text-[#5A5D65] dark:text-[#A1A4AE]">
              {language === 'el'
                ? 'Ελέγξτε τις λεπτομέρειες του έργου σας πριν από την υποβολή. Μπορείτε να επεξεργαστείτε οποιαδήποτε ενότητα χωρίς να χάσετε τα στοιχεία σας.'
                : 'Review your project inquiry before submitting. You can jump back to edit any section without losing your entered information.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Review Card 1: Services */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10]">
                <div className="flex items-center justify-between mb-2">
                  <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                    {language === 'el' ? '1. Υπηρεσίες' : '1. Selected Services'}
                  </span>
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3 shrink-0" />
                    <span>{language === 'el' ? 'Επεξεργασία' : 'Edit'}</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {draft.selectedServices.map((id) => {
                    const opt = INQUIRY_SERVICE_OPTIONS.find((o) => o.id === id);
                    return (
                      <span
                        key={id}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] text-[#17181B] dark:text-[#F5F5F7]"
                      >
                        {opt ? opt.label[language] : id}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Review Card 2: Budget & Timeline */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10]">
                <div className="flex items-center justify-between mb-2">
                  <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                    {language === 'el'
                      ? '3. Προϋπολογισμός & Χρόνος'
                      : '3. Budget & Timeline'}
                  </span>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3 shrink-0" />
                    <span>{language === 'el' ? 'Επεξεργασία' : 'Edit'}</span>
                  </button>
                </div>
                <div className="type-body-sm text-[#17181B] dark:text-[#F5F5F7] space-y-1">
                  <div>
                    <span className="text-[#5A5D65] dark:text-[#A1A4AE]">
                      {language === 'el' ? 'Προϋπολογισμός: ' : 'Budget: '}
                    </span>
                    <span className="font-semibold">
                      {draft.budgetRange
                        ? INQUIRY_BUDGET_OPTIONS.find(
                            (b) => b.id === draft.budgetRange
                          )?.label[language]
                        : language === 'el'
                        ? 'Θα συζητηθεί'
                        : 'Prefer to discuss'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5A5D65] dark:text-[#A1A4AE]">
                      {language === 'el' ? 'Χρονοδιάγραμμα: ' : 'Timeline: '}
                    </span>
                    <span className="font-semibold">
                      {draft.timeline
                        ? INQUIRY_TIMELINE_OPTIONS.find(
                            (t) => t.id === draft.timeline
                          )?.label[language]
                        : language === 'el'
                        ? 'Ευέλικτο'
                        : 'Flexible'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Review Card 3: Project Details */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10]">
              <div className="flex items-center justify-between mb-2">
                <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                  {language === 'el'
                    ? '2. Λεπτομέρειες Έργου'
                    : '2. Project Details'}
                </span>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3 shrink-0" />
                  <span>{language === 'el' ? 'Επεξεργασία' : 'Edit'}</span>
                </button>
              </div>
              <p className="type-body-sm text-[#17181B] dark:text-[#F5F5F7] whitespace-pre-wrap mb-2">
                {draft.projectDescription}
              </p>
              {(draft.desiredOutcomes || draft.referenceUrl) && (
                <div className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] space-y-1 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                  {draft.desiredOutcomes && (
                    <div>
                      <strong className="text-[#17181B] dark:text-[#F5F5F7]">
                        {language === 'el' ? 'Στόχοι: ' : 'Outcomes: '}
                      </strong>
                      {draft.desiredOutcomes}
                    </div>
                  )}
                  {draft.referenceUrl && (
                    <div>
                      <strong className="text-[#17181B] dark:text-[#F5F5F7]">
                        URL:{' '}
                      </strong>
                      {draft.referenceUrl}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Review Card 4: Contact Information */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F7F8] dark:bg-[#101113] border border-black/[0.08] dark:border-white/[0.10]">
              <div className="flex items-center justify-between mb-2">
                <span className="type-eyebrow text-[#5A5D65] dark:text-[#A1A4AE]">
                  {language === 'el'
                    ? '4. Στοιχεία Επικοινωνίας'
                    : '4. Contact Information'}
                </span>
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className="type-meta-category text-[#0066DD] dark:text-[#64AAFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3 shrink-0" />
                  <span>{language === 'el' ? 'Επεξεργασία' : 'Edit'}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 type-body-sm text-[#17181B] dark:text-[#F5F5F7]">
                <div>
                  <span className="text-[#5A5D65] dark:text-[#A1A4AE]">
                    {language === 'el' ? 'Όνομα: ' : 'Name: '}
                  </span>
                  <span className="font-semibold">{draft.contactName}</span>
                </div>
                <div>
                  <span className="text-[#5A5D65] dark:text-[#A1A4AE]">
                    Email:{' '}
                  </span>
                  <span className="font-semibold">{draft.contactEmail}</span>
                </div>
                {draft.company && (
                  <div>
                    <span className="text-[#5A5D65] dark:text-[#A1A4AE]">
                      {language === 'el' ? 'Εταιρεία: ' : 'Company: '}
                    </span>
                    <span className="font-semibold">{draft.company}</span>
                  </div>
                )}
                {draft.phone && (
                  <div>
                    <span className="text-[#5A5D65] dark:text-[#A1A4AE]">
                      {language === 'el' ? 'Τηλέφωνο: ' : 'Phone: '}
                    </span>
                    <span className="font-semibold">{draft.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {errors.form && (
              <p
                role="alert"
                className="text-sm font-medium text-red-600 dark:text-red-400 flex items-center gap-1.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errors.form}</span>
              </p>
            )}

            {errors.form && failureMailtoUrl && (
              <a
                href={failureMailtoUrl}
                className="type-button min-h-[44px] self-start inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#0066DD]/30 dark:border-[#64AAFF]/35 text-[#0066DD] dark:text-[#64AAFF] hover:bg-[#0066DD]/[0.06] dark:hover:bg-[#0A84FF]/[0.10] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'el'
                    ? `Αποστολή μέσω Email (${CONTACT_EMAILS.general})`
                    : `Send via Email (${CONTACT_EMAILS.general})`}
                </span>
              </a>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-black/[0.08] dark:border-white/[0.10]">
              <GlassButton
                type="button"
                variant="glass"
                size="md"
                onClick={() => goToStep(4)}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{language === 'el' ? 'Πίσω' : 'Back'}</span>
              </GlassButton>

              <div className="flex items-center gap-3">
                <span className="type-meta text-[#5A5D65] dark:text-[#A1A4AE] hidden md:inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
                  <span>{CONTACT_EMAILS.general}</span>
                </span>
                <GlassButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                >
                  <span>
                    {isSubmitting
                      ? language === 'el'
                        ? 'Υποβολή Αιτήματος...'
                        : 'Submitting Inquiry...'
                      : language === 'el'
                      ? 'Υποβολή Αιτήματος Έργου'
                      : 'Submit Project Inquiry'}
                  </span>
                  <Send className="w-4 h-4 shrink-0" />
                </GlassButton>
              </div>
            </div>
          </div>
        )}
      </form>
    </GlassPanel>
  );
};
