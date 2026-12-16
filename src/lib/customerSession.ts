import type { ApprovedDocumentCategory, DocumentReviewStatus } from '../data/documentCategories';

export interface CustomerApplicantSummary {
  name: string;
  referenceId: string;
  city: string;
  state: string;
  preferredTier: string;
  investmentCategory: string;
  createdAt: string;
}

export interface CustomerSessionState {
  sessionToken: string;
  expiresAt: string;
  applicant: CustomerApplicantSummary;
}

export interface DocumentVersionSummary {
  id: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentReviewStatus;
  versionNumber: number;
  isCurrent: boolean;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface DocumentChecklistItem {
  category: ApprovedDocumentCategory;
  status: DocumentReviewStatus;
  statusMessage: string;
  canUploadOrReplace: boolean;
  currentDocument: {
    id: string;
    documentType: string;
    originalFilename: string;
    mimeType: string;
    sizeBytes: number;
    status: DocumentReviewStatus;
    versionNumber: number;
    rejectionReason: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
  } | null;
  versions: DocumentVersionSummary[];
}

export interface DocumentReviewHistoryEntry {
  id: string;
  document_id: string;
  document_type: string;
  version_number: number;
  action: string;
  previous_status: string | null;
  new_status: string;
  reason: string | null;
  actor_type: string;
  created_at: string;
}

export interface CustomerDashboardPayload {
  applicant: CustomerApplicantSummary;
  summary: {
    totalRequired: number;
    uploaded: number;
    pending: number;
    underReview: number;
    approved: number;
    rejected: number;
  };
  documents: DocumentChecklistItem[];
  reviewHistory: DocumentReviewHistoryEntry[];
}

export async function customerEdgeFetch(
  url: string,
  options: RequestInit,
  timeoutMs = 25000
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    const text = await res.text();
    let parsed: Record<string, unknown> = {};
    if (text) {
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        parsed = { raw: text };
      }
    }
    return { ok: res.ok, status: res.status, data: parsed };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function classifyCustomerTransportError(
  err: unknown,
  functionName: string
): Promise<string> {
  if (err instanceof Error && err.name === 'AbortError') {
    return 'The request timed out while connecting to Supabase. Please check your connection and try again.';
  }
  const msg = err instanceof Error ? err.message.trim() : '';
  if (/failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(msg)) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return 'Network error: Your device appears to be offline. Reconnect to the internet and try again.';
    }
    try {
      const healthRes = await fetch('/api/health', { method: 'GET', cache: 'no-store' });
      if (healthRes.ok) {
        const origin = typeof window !== 'undefined' ? window.location.origin : 'this domain';
        return `CORS or Edge Function connection block: Your internet is online, but ${functionName} on Supabase could not complete the cross-origin request from ${origin}.`;
      }
    } catch {
      // Ignore secondary health check failure
    }
    return 'Network error: Unable to reach the customer portal service. Please try again shortly.';
  }
  return msg || 'Unable to complete your request right now. Please try again.';
}

export function classifyCustomerHttpError(
  status: number,
  data: Record<string, unknown>,
  fallback: string
): string {
  const apiError =
    (typeof data.error === 'string' && data.error.trim()) ||
    (typeof data.message === 'string' && data.message.trim()) ||
    '';

  if (status === 404 && !apiError) {
    return 'Customer portal Edge Function was not found on this Supabase project (HTTP 404).';
  }
  if (status === 429) {
    return apiError || 'Too many attempts. Please wait a few minutes and try again.';
  }
  return apiError || fallback;
}
