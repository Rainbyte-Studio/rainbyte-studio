import type { Language, Project } from './portfolio.ts';

export type CanonicalServiceId =
  | 'web-design-dev'
  | 'branding-identity'
  | 'web-applications'
  | 'games-interactive'
  | 'digital-strategy-growth'
  | 'hosting-maintenance-support';

export type InquiryServiceSelectionId = CanonicalServiceId | 'other';

export type FinderNeedId =
  | 'new-website-ecommerce'
  | 'brand-visual-identity'
  | 'custom-app-product'
  | 'game-interactive'
  | 'improve-existing-presence'
  | 'hosting-maintenance-support'
  | 'not-sure-yet';

export type FinderPriorityId =
  | 'launch-new-idea'
  | 'improve-existing-experience'
  | 'build-something-custom'
  | 'refresh-existing-brand'
  | 'improve-usability'
  | 'create-engaging-interactions'
  | 'support-maintain-systems';

export type BudgetRangeId =
  | 'under-1k'
  | '1k-3k'
  | '3k-5k'
  | '5k-10k'
  | '10k-plus'
  | 'not-sure';

export type TimelineOptionId =
  | 'asap'
  | '1-3-months'
  | '3-6-months'
  | 'flexible';

export type ProjectOriginType =
  | 'new-idea'
  | 'existing-project'
  | 'not-specified';

export type InquiryEntrySource =
  | 'homepage-cta'
  | 'service-finder'
  | 'services-finder'
  | 'services-card'
  | 'services-page'
  | 'contact-page'
  | 'direct-contact'
  | 'portfolio-project'
  | 'rainbyte-orb';

export type InquiryDeliveryStatus =
  | 'queued'
  | 'delivered'
  | 'unconfigured'
  | 'rate_limited'
  | 'duplicate'
  | 'validation_error'
  | 'failed';

export interface ServiceFinderAnswers {
  needs: FinderNeedId[];
  priorities: FinderPriorityId[];
}

export interface ServiceRecommendationItem {
  serviceId: CanonicalServiceId;
  score: number;
  matchedNeeds: FinderNeedId[];
  matchedPriorities: FinderPriorityId[];
  title: Record<Language, string>;
  headline: Record<Language, string>;
  subtitle: Record<Language, string>;
  reason: Record<Language, string>;
  description: Record<Language, string>;
  capabilities: Record<Language, string[]>;
}

export interface ServiceFinderRecommendation {
  primaryService: ServiceRecommendationItem;
  complementaryServices: ServiceRecommendationItem[];
  explanation: Record<Language, string>;
  recommendedProjects: Project[];
  preselectedInquiryServices: InquiryServiceSelectionId[];
  isUncertainIntent: boolean;
}

export interface SmartInquiryDraftState {
  currentStep: 1 | 2 | 3 | 4 | 5;
  source: InquiryEntrySource;
  selectedServices: InquiryServiceSelectionId[];
  serviceFinderAnswers?: ServiceFinderAnswers;
  referenceProjectId?: string;
  projectDescription: string;
  referenceUrl: string;
  desiredOutcomes: string;
  projectOrigin?: ProjectOriginType;
  budgetRange?: BudgetRangeId;
  timeline?: TimelineOptionId;
  contactName: string;
  contactEmail: string;
  company: string;
  phone: string;
  privacyConsentAccepted: boolean;
  marketingConsentAccepted: boolean;
  websiteHoneypot?: string;
  honeypotWebsite?: string;
}

/**
 * Typed inquiry record prepared for future Yillee CRM Lead / Inquiry ingestion
 * and server-side email notification to `hello@rainbyte.studio`.
 */
export interface YilleeProjectInquiryRecord {
  inquiryId: string;
  idempotencyKey: string;
  createdAt: string;
  source: InquiryEntrySource;
  selectedServices: InquiryServiceSelectionId[];
  serviceFinderAnswers?: ServiceFinderAnswers;
  referenceProjectId?: string;
  projectDescription: string;
  referenceUrl?: string;
  desiredOutcomes?: string;
  projectOrigin?: ProjectOriginType;
  budgetRange?: BudgetRangeId;
  timeline?: TimelineOptionId;
  contactName: string;
  contactEmail: string;
  company?: string;
  phone?: string;
  privacyConsentAccepted: boolean;
  marketingConsentAccepted: boolean;
  consentVersion: string;
  language?: Language;
  recipientEmail?: string;
  deliveryStatus: InquiryDeliveryStatus;
}

export interface InquirySubmissionRequest {
  idempotencyKey: string;
  source: InquiryEntrySource;
  selectedServices: InquiryServiceSelectionId[];
  serviceFinderAnswers?: ServiceFinderAnswers;
  referenceProjectId?: string;
  projectDescription: string;
  referenceUrl?: string;
  desiredOutcomes?: string;
  projectOrigin?: ProjectOriginType;
  budgetRange?: BudgetRangeId;
  timeline?: TimelineOptionId;
  contactName: string;
  contactEmail: string;
  company?: string;
  phone?: string;
  privacyConsentAccepted: boolean;
  marketingConsentAccepted: boolean;
  consentVersion: string;
  language?: Language;
  websiteHoneypot?: string;
  honeypotWebsite?: string;
}

export interface InquirySubmissionResponse {
  ok: boolean;
  delivered: boolean;
  deliveryStatus: InquiryDeliveryStatus;
  inquiryId: string;
  createdAt?: string;
  recipientEmail: string;
  message: string;
  fallbackMailtoUrl?: string;
  errors?: Record<string, string>;
  record?: YilleeProjectInquiryRecord;
}

export interface InquiryLaunchContext {
  mode?: 'finder' | 'inquiry';
  source?: InquiryEntrySource;
  preselectedServices?: InquiryServiceSelectionId[];
  serviceFinderAnswers?: ServiceFinderAnswers;
  referenceProjectId?: string;
  skipStep1IfPreselected?: boolean;
  /** Client-only starting text for the description field; the visitor can edit it. */
  prefillDescription?: string;
}
