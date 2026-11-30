import type {
  InquirySubmissionRequest,
  InquirySubmissionResponse,
  YilleeProjectInquiryRecord,
} from '../types/inquiry.ts';
import { CONTACT_EMAILS, PUBLISHED_PROJECTS } from '../data/projects.ts';
import {
  INQUIRY_BUDGET_OPTIONS,
  INQUIRY_SERVICE_OPTIONS,
  INQUIRY_TIMELINE_OPTIONS,
  PROJECT_ORIGIN_OPTIONS,
} from './inquiryValidation.ts';

/**
 * Official Rainbyte Studio general project inquiry recipient.
 * Customer & technical support remains help@rainbyte.studio.
 */
export const INQUIRY_RECIPIENT_EMAIL = CONTACT_EMAILS.general; // 'hello@rainbyte.studio'

/**
 * Formats a human-readable summary of a YilleeProjectInquiryRecord for email / clipboard handoff.
 */
export function formatInquirySummaryText(
  record: YilleeProjectInquiryRecord
): string {
  const serviceLabels = record.selectedServices.map((id) => {
    const found = INQUIRY_SERVICE_OPTIONS.find((opt) => opt.id === id);
    return found ? found.label.en : id;
  });

  const budgetLabel = record.budgetRange
    ? INQUIRY_BUDGET_OPTIONS.find((b) => b.id === record.budgetRange)?.label
        .en || record.budgetRange
    : 'Not specified / Prefer to discuss';

  const timelineLabel = record.timeline
    ? INQUIRY_TIMELINE_OPTIONS.find((t) => t.id === record.timeline)?.label
        .en || record.timeline
    : 'Not specified / Flexible';

  const originLabel = record.projectOrigin
    ? PROJECT_ORIGIN_OPTIONS.find((o) => o.id === record.projectOrigin)?.label
        .en || record.projectOrigin
    : 'Not specified';

  const referenceProject = record.referenceProjectId
    ? PUBLISHED_PROJECTS.find((p) => p.id === record.referenceProjectId)
    : undefined;

  const lines: string[] = [
    `Rainbyte Studio — Project Inquiry (${record.inquiryId})`,
    `--------------------------------------------------`,
    `Name: ${record.contactName}`,
    `Email: ${record.contactEmail}`,
    ...(record.company ? [`Company / Organization: ${record.company}`] : []),
    ...(record.phone ? [`Telephone: ${record.phone}`] : []),
    ``,
    `Selected Services: ${serviceLabels.join(', ')}`,
    ...(referenceProject
      ? [
          `Reference Portfolio Project: ${referenceProject.title} (${referenceProject.id})`,
        ]
      : []),
    `Project Type / Stage: ${originLabel}`,
    `Budget Range (Indicative): ${budgetLabel}`,
    `Timeline: ${timelineLabel}`,
    ...(record.referenceUrl
      ? [`Reference / Existing URL: ${record.referenceUrl}`]
      : []),
    ...(record.desiredOutcomes
      ? [`Desired Outcomes: ${record.desiredOutcomes}`]
      : []),
    ``,
    `Project Description:`,
    record.projectDescription,
    ``,
    `--------------------------------------------------`,
    `Submitted At: ${record.createdAt}`,
    `Consent Version: ${record.consentVersion}`,
  ];

  return lines.join('\n');
}

/**
 * Builds a mailto: URL targeting hello@rainbyte.studio with the structured inquiry summary.
 */
export function buildInquiryMailtoFallback(
  record: YilleeProjectInquiryRecord
): string {
  const primaryService =
    INQUIRY_SERVICE_OPTIONS.find((o) => o.id === record.selectedServices[0])
      ?.label.en || 'Project Inquiry';
  const subject = `Project Inquiry: ${primaryService} — ${record.contactName} (${record.inquiryId})`;
  const body = formatInquirySummaryText(record);
  return `mailto:${INQUIRY_RECIPIENT_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

/** Sends the inquiry to the website backend. A lost response leaves the same key available for retry. */
export async function submitProjectInquiry(payload: InquirySubmissionRequest): Promise<InquirySubmissionResponse> {
  const response = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Inquiry endpoint unavailable');
  }
  return response.json();
}
