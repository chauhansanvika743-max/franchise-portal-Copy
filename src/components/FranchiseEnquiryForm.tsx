import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { AssistantApplicantContext } from './EnquiryAssistant';
import type { TierKey } from './InvestmentSection';
import {
  FEE_AND_SECURITY_DISTINCTION,
  INVESTMENT_DATA,
  SPACE_INCONSISTENCY_ADVISORY,
  SPACE_REQUIREMENTS,
} from '../data/franchiseKnowledge';
import { APPROVED_DOCUMENT_CATEGORIES } from '../data/documentCategories';
import { trackEvent } from '../utils/analytics';
import {
  getEdgeFunctionUrl,
  getSupabaseAnonHeaders,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';

export interface FranchiseEnquiryFormValues {
  name: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  investmentCapacity: string;
  preferredTier: TierKey;
  availableCommercialProperty: string;
  availableShowroomAreaSqFt: string;
  propertyLocation: string;
  workshopAvailability: string;
  additionalNotes: string;
  acknowledgedTerms: boolean;
}

interface UploadedDocSummary {
  id: string;
  documentType: string;
  originalFilename: string;
}

interface SubmittedReceipt {
  enquiryId?: string;
  referenceId: string;
  createdAt: string;
  uploadToken?: string;
  summary: {
    name: string;
    city: string;
    state: string;
    investmentCategory: string;
    preferredTier?: string;
    investmentCapacity?: string;
    availableCommercialProperty?: string;
    availableShowroomAreaSqFt?: string;
    propertyLocation?: string;
    workshopAvailability?: string;
    additionalNotes?: string;
  };
  message: string;
}

interface FranchiseEnquiryFormProps {
  onContextUpdate: (ctx: AssistantApplicantContext) => void;
  selectedTier?: TierKey;
  onTierChange?: (tier: TierKey) => void;
  onNavigate?: (path: string) => void;
}

const TIER_TO_CATEGORY: Record<TierKey, string> = {
  'Tier 1': 'Tier 1 (₹7,35,70,000 Components / ₹7.5 Crore Document Stated)',
  'Tier 2': 'Tier 2 (To be confirmed)',
  'Tier 3': 'Tier 3 (To be confirmed)',
};

const COMMERCIAL_PROPERTY_OPTIONS = [
  'Owned Commercial Property',
  'Leased / Rented Commercial Property',
  'Property Identified (Lease / Purchase Pending)',
  'Currently Identifying Commercial Property',
  'No Commercial Property Identified Yet',
];

const WORKSHOP_AVAILABILITY_OPTIONS = [
  'Yes — Workshop Space Included On-Site',
  'Yes — Separate / Adjacent Workshop Space',
  'Requires Clarification with Company First',
  'No — Showroom Space Only',
];

const INVESTMENT_CAPACITY_PRESETS = [
  '₹7.5 Crore & above (Tier 1 Ready)',
  '₹5 Crore – ₹7.49 Crore',
  '₹2 Crore – ₹4.99 Crore',
  'Below ₹2 Crore',
  'Self-Funded + Bank Finance Arrangement',
];

const SUPPORTING_DOC_TYPES = [...APPROVED_DOCUMENT_CATEGORIES];

const RECEIPT_STORAGE_KEY = 'kj_franchise_submitted_receipt_v1';

const EMPTY_FORM: FranchiseEnquiryFormValues = {
  name: '',
  mobile: '',
  email: '',
  city: '',
  state: '',
  investmentCapacity: '',
  preferredTier: 'Tier 1',
  availableCommercialProperty: '',
  availableShowroomAreaSqFt: '',
  propertyLocation: '',
  workshopAvailability: '',
  additionalNotes: '',
  acknowledgedTerms: false,
};

function generateSubmissionKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function buildComposedShowroomDetails(values: FranchiseEnquiryFormValues): string {
  const baseParts = [
    `Tier: ${values.preferredTier}`,
    `Capacity: ${values.investmentCapacity.trim().slice(0, 70)}`,
    `Property: ${values.availableCommercialProperty.trim().slice(0, 70)}`,
    `Area: ${values.availableShowroomAreaSqFt.trim().slice(0, 50)}`,
    `Location: ${values.propertyLocation.trim().slice(0, 100)}`,
    `Workshop: ${values.workshopAvailability.trim().slice(0, 60)}`,
  ];
  const notes = values.additionalNotes.trim();
  if (notes) {
    const notesSegment = `Notes: ${notes}`;
    const joinedBase = baseParts.join(' | ');
    if (joinedBase.length + 3 + notesSegment.length <= 600) {
      return `${joinedBase} | ${notesSegment}`;
    }
    const remaining = Math.max(80, 600 - notesSegment.length - 3);
    return `${joinedBase.slice(0, remaining)} | ${notesSegment}`.slice(0, 600);
  }
  return baseParts.join(' | ').slice(0, 600);
}

function validateForm(values: FranchiseEnquiryFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = values.name.trim();
  const digits = values.mobile
    .replace(/\D/g, '')
    .replace(/^91(?=\d{10}$)/, '')
    .replace(/^0(?=\d{10}$)/, '');
  const email = values.email.trim();
  const city = values.city.trim();
  const state = values.state.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your full name (minimum 2 characters).';
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (city.length < 2) {
    errors.city = 'Please enter your preferred city or district.';
  }
  if (state.length < 2) {
    errors.state = 'Please enter your state.';
  }
  if (values.investmentCapacity.trim().length < 2) {
    errors.investmentCapacity = 'Please state or select your approximate investment capacity.';
  }
  if (!(['Tier 1', 'Tier 2', 'Tier 3'] as TierKey[]).includes(values.preferredTier)) {
    errors.preferredTier = 'Please select your preferred market tier.';
  }
  if (!values.availableCommercialProperty.trim()) {
    errors.availableCommercialProperty = 'Please select your commercial property availability status.';
  }
  if (values.availableShowroomAreaSqFt.trim().length < 2) {
    errors.availableShowroomAreaSqFt =
      'Please enter available showroom area in sq. ft. (or "Identifying").';
  }
  if (values.propertyLocation.trim().length < 3) {
    errors.propertyLocation =
      'Please enter the property location (e.g. Main Market, Shopping Mall, City Centre).';
  }
  if (!values.workshopAvailability.trim()) {
    errors.workshopAvailability = 'Please indicate workshop availability status.';
  }
  if (!values.acknowledgedTerms) {
    errors.acknowledgedTerms =
      'Please acknowledge the preliminary review, no-payment, and privacy notice.';
  }
  return errors;
}

export const FranchiseEnquiryForm: React.FC<FranchiseEnquiryFormProps> = ({
  onContextUpdate,
  selectedTier,
  onTierChange,
  onNavigate,
}) => {
  const handlePolicyLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };
  const [values, setValues] = useState<FranchiseEnquiryFormValues>({
    ...EMPTY_FORM,
    preferredTier: selectedTier ?? 'Tier 1',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submissionKey, setSubmissionKey] = useState<string>(() => generateSubmissionKey());
  const hasTrackedStartRef = useRef(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(() => {
    try {
      const saved = localStorage.getItem(RECEIPT_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as SubmittedReceipt;
    } catch {
      // Ignore storage error
    }
    return null;
  });
  const [selectedDocType, setSelectedDocType] = useState<string>(SUPPORTING_DOC_TYPES[0]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocSummary[]>([]);
  const [postSubmitDocChoice, setPostSubmitDocChoice] = useState<'choice' | 'upload_now' | 'later'>('choice');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedTier && selectedTier !== values.preferredTier) {
      setValues((prev) => ({ ...prev, preferredTier: selectedTier }));
    }
  }, [selectedTier, values.preferredTier]);

  useEffect(() => {
    if (receipt) {
      const propParts = [
        receipt.summary.availableCommercialProperty,
        receipt.summary.availableShowroomAreaSqFt,
        receipt.summary.workshopAvailability,
      ]
        .map((v) => v?.trim())
        .filter(Boolean);

      onContextUpdate({
        name: receipt.summary.name,
        city: receipt.summary.city,
        state: receipt.summary.state,
        location: receipt.summary.propertyLocation,
        investmentCategory: receipt.summary.investmentCategory,
        investmentCapacity: receipt.summary.investmentCapacity,
        propertyDetails: propParts.length > 0 ? propParts.join(' · ') : undefined,
        referenceId: receipt.referenceId,
      });
    }
  }, [receipt, onContextUpdate]);

  const handleFormFocus = () => {
    if (!hasTrackedStartRef.current) {
      hasTrackedStartRef.current = true;
      trackEvent('enquiry_start');
    }
  };

  const updateField = <K extends keyof FranchiseEnquiryFormValues>(
    field: K,
    val: FranchiseEnquiryFormValues[K]
  ) => {
    const nextValues = { ...values, [field]: val };
    setValues(nextValues);
    if (field === 'preferredTier' && onTierChange) {
      onTierChange(val as TierKey);
    }
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    setServerError(null);
    const propParts = [
      nextValues.availableCommercialProperty.trim(),
      nextValues.availableShowroomAreaSqFt.trim(),
      nextValues.workshopAvailability.trim(),
    ].filter(Boolean);

    onContextUpdate({
      name: nextValues.name.trim() || undefined,
      city: nextValues.city.trim() || undefined,
      state: nextValues.state.trim() || undefined,
      location: nextValues.propertyLocation.trim() || undefined,
      investmentCategory: TIER_TO_CATEGORY[nextValues.preferredTier],
      investmentCapacity: nextValues.investmentCapacity.trim() || undefined,
      propertyDetails: propParts.length > 0 ? propParts.join(' · ') : undefined,
      referenceId: receipt?.referenceId,
    });
  };

const REQUEST_TIMEOUT_MS = 25000;

interface ClassifiedFetchResult {
  ok: boolean;
  status: number;
  data: Record<string, unknown>;
}

async function fetchWithTimeout(url: string, options: RequestInit): Promise<ClassifiedFetchResult> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: Record<string, unknown> = {};
    if (rawText) {
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        // Non-JSON response (e.g., gateway HTML error)
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      data: parsed,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function isSameOriginReachable(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch('/api/health', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

function classifyHttpFailure(
  status: number,
  typed: { error?: string; message?: string; code?: string; referenceId?: string },
  flow: 'enquiry' | 'upload'
): string {
  const serverMsg = (typed.error || typed.message || '').trim();
  const fnName = flow === 'enquiry' ? 'submit-enquiry' : 'create-upload-url';

  if (status === 400) {
    return (
      serverMsg ||
      'Validation error: Please check and correct the highlighted fields and try again.'
    );
  }
  if (status === 401) {
    return (
      serverMsg ||
      'Authorization error: Supabase rejected the request credentials (HTTP 401). Please verify project configuration.'
    );
  }
  if (status === 403) {
    return (
      serverMsg ||
      `CORS / Origin error: Supabase ${fnName} rejected requests from this website origin (HTTP 403).`
    );
  }
  if (status === 404 || typed.code === 'NOT_FOUND') {
    return `Service unavailable: The Supabase ${fnName} Edge Function was not found on project fhhgbpgfjkkenxtbfaxh (HTTP 404).`;
  }
  if (status === 409) {
    return (
      serverMsg ||
      `Duplicate submission: An enquiry with these details is already recorded${
        typed.referenceId ? ` under reference ${typed.referenceId}` : ''
      }.`
    );
  }
  if (status === 429) {
    return (
      serverMsg ||
      'Rate limit reached: Too many attempts from your connection. Please wait a few minutes before retrying.'
    );
  }
  if (status >= 500) {
    return (
      serverMsg ||
      `Database / server error while processing your request (HTTP ${status}). Your entered details have been preserved—please retry shortly.`
    );
  }
  return serverMsg || `Request failed (HTTP ${status}). Please check your entries and try again.`;
}

async function classifyTransportError(err: unknown, flow: 'enquiry' | 'upload'): Promise<string> {
  if (err instanceof Error) {
    if (err.name === 'AbortError') {
      return flow === 'enquiry'
        ? 'Network timeout: The enquiry submission took too long to respond. Your form entries are preserved—please retry.'
        : 'Network timeout: Document upload authorization timed out. Your enquiry reference is saved—you can retry uploading.';
    }

    const msg = err.message.trim();
    const isTransportFailure =
      /failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(msg);

    if (isTransportFailure) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return 'Network error: Your device appears to be offline. Reconnect to the internet and submit again.';
      }
      const originUp = await isSameOriginReachable();
      if (!originUp) {
        return 'Network error: Unable to establish an internet connection to submit your form. Please check your connection and retry.';
      }
      const fnName = flow === 'enquiry' ? 'submit-enquiry' : 'create-upload-url';
      const currentOrigin =
        typeof window !== 'undefined' ? window.location.origin : 'this domain';
      return flow === 'enquiry'
        ? `CORS or Supabase Edge Function block: Your internet connection is active, but the browser could not complete the cross-origin request to Supabase (${fnName}) from ${currentOrigin}. Please ensure ${fnName} is deployed with ${currentOrigin} allowed in CORS.`
        : `CORS or Supabase Edge Function block: Your internet connection is active, but the browser blocked the cross-origin request to ${fnName} from ${currentOrigin}. Your enquiry reference is saved—you can retry once CORS is active.`;
    }

    if (msg) {
      return msg;
    }
  }

  return flow === 'enquiry'
    ? 'Unable to submit your enquiry right now. Your entered data is preserved—please try again.'
    : 'Document upload failed. Please try again.';
}

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors = validateForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setServerError('Validation error: Please review and complete the highlighted required fields.');
      return;
    }

    if (!isSupabaseConfigured) {
      setServerError(
        'Configuration error: Supabase project credentials (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) are not configured in this environment yet.'
      );
      return;
    }

    setIsSubmitting(true);
    setServerError(null);
    setFieldErrors({});

    try {
      const investmentCategory = TIER_TO_CATEGORY[values.preferredTier];
      const showroomDetails = buildComposedShowroomDetails(values);

      const { ok, status, data } = await fetchWithTimeout(
        getEdgeFunctionUrl('submit-enquiry'),
        {
          method: 'POST',
          headers: getSupabaseAnonHeaders(),
          body: JSON.stringify({
            name: values.name,
            mobile: values.mobile,
            email: values.email,
            city: values.city,
            state: values.state,
            investmentCapacity: values.investmentCapacity,
            preferredTier: values.preferredTier,
            investmentCategory,
            availableCommercialProperty: values.availableCommercialProperty,
            availableShowroomAreaSqFt: values.availableShowroomAreaSqFt,
            propertyLocation: values.propertyLocation,
            workshopAvailability: values.workshopAvailability,
            additionalNotes: values.additionalNotes.trim(),
            showroomDetails,
            acknowledgedTerms: values.acknowledgedTerms,
            acknowledgedPrivacy: values.acknowledgedTerms,
            submissionKey,
            companyWebsite: honeypot,
          }),
        }
      );

      const typed = data as {
        enquiryId?: string;
        referenceId?: string;
        createdAt?: string;
        uploadToken?: string;
        summary?: SubmittedReceipt['summary'];
        message?: string;
        error?: string;
        code?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!ok) {
        if (typed.fieldErrors) {
          setFieldErrors(typed.fieldErrors);
        }
        setServerError(classifyHttpFailure(status, typed, 'enquiry'));
        return;
      }

      if (!typed.referenceId || !typed.summary) {
        setServerError(
          'Unexpected server response while recording your enquiry. Your form entries are preserved—please verify or retry.'
        );
        return;
      }

      const confirmed: SubmittedReceipt = {
        enquiryId: typed.enquiryId,
        referenceId: typed.referenceId,
        createdAt: typed.createdAt || new Date().toISOString(),
        uploadToken: typed.uploadToken,
        summary: {
          ...typed.summary,
          preferredTier: typed.summary.preferredTier || values.preferredTier,
          investmentCapacity: typed.summary.investmentCapacity || values.investmentCapacity.trim(),
          availableCommercialProperty:
            typed.summary.availableCommercialProperty || values.availableCommercialProperty,
          availableShowroomAreaSqFt:
            typed.summary.availableShowroomAreaSqFt || values.availableShowroomAreaSqFt.trim(),
          propertyLocation: typed.summary.propertyLocation || values.propertyLocation.trim(),
          workshopAvailability:
            typed.summary.workshopAvailability || values.workshopAvailability,
          additionalNotes:
            typed.summary.additionalNotes || values.additionalNotes.trim() || undefined,
        },
        message:
          typed.message ||
          'Your preliminary franchise enquiry has been recorded in Supabase for review.',
      };

      setReceipt(confirmed);
      setPostSubmitDocChoice('choice');
      trackEvent('enquiry_submit', {
        category: confirmed.summary.investmentCategory,
        tier: values.preferredTier,
        state: confirmed.summary.state,
      });
      try {
        const { uploadToken: _omitToken, ...persistable } = confirmed;
        localStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(persistable));
      } catch {
        // Ignore storage errors
      }

      const propParts = [
        confirmed.summary.availableCommercialProperty,
        confirmed.summary.availableShowroomAreaSqFt,
        confirmed.summary.workshopAvailability,
      ]
        .map((v) => v?.trim())
        .filter(Boolean);

      onContextUpdate({
        name: confirmed.summary.name,
        city: confirmed.summary.city,
        state: confirmed.summary.state,
        location: confirmed.summary.propertyLocation,
        investmentCategory: confirmed.summary.investmentCategory,
        investmentCapacity: confirmed.summary.investmentCapacity,
        propertyDetails: propParts.length > 0 ? propParts.join(' · ') : showroomDetails,
        referenceId: confirmed.referenceId,
      });
    } catch (err: unknown) {
      setServerError(await classifyTransportError(err, 'enquiry'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !receipt?.uploadToken || !supabase) return;

    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Each supporting file must be 10 MB or smaller.');
      return;
    }

    const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png', 'video/mp4']);
    if (!allowedTypes.has(file.type)) {
      setUploadError('Allowed formats: PDF, JPEG, PNG, or MP4.');
      return;
    }

    setUploadingDoc(true);
    try {
      const { ok, status, data } = await fetchWithTimeout(
        getEdgeFunctionUrl('create-upload-url'),
        {
          method: 'POST',
          headers: getSupabaseAnonHeaders(),
          body: JSON.stringify({
            uploadToken: receipt.uploadToken,
            documentType: selectedDocType,
            filename: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
          }),
        }
      );

      const signData = data as {
        documentId?: string;
        path?: string;
        token?: string;
        error?: string;
        message?: string;
        code?: string;
      };

      if (!ok || !signData.path || !signData.token || !signData.documentId) {
        setUploadError(classifyHttpFailure(status, signData, 'upload'));
        return;
      }

      const { error: uploadErr } = await supabase.storage
        .from('franchise-documents')
        .uploadToSignedUrl(signData.path, signData.token, file, {
          contentType: file.type,
        });

      if (uploadErr) {
        setUploadError(uploadErr.message || 'Storage upload failed. Please try again.');
        return;
      }

      setUploadedDocs((prev) => [
        ...prev,
        {
          id: signData.documentId as string,
          documentType: selectedDocType,
          originalFilename: file.name,
        },
      ]);
    } catch (err: unknown) {
      setUploadError(await classifyTransportError(err, 'upload'));
    } finally {
      setUploadingDoc(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleStartNewEnquiry = () => {
    setReceipt(null);
    setValues({ ...EMPTY_FORM, preferredTier: selectedTier ?? 'Tier 1' });
    setFieldErrors({});
    setServerError(null);
    setUploadedDocs([]);
    setUploadError(null);
    setPostSubmitDocChoice('choice');
    setSubmissionKey(generateSubmissionKey());
    try {
      localStorage.removeItem(RECEIPT_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    onContextUpdate({});
  };

  const tierInfo = INVESTMENT_DATA[values.preferredTier];

  return (
    <section id="enquiry-form" className="scroll-mt-20 bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Guidance + Dynamic Tier & Space Reference Column */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div>
              <p className="text-sm font-semibold text-[#8A6522]">
                Preliminary Franchise Application
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F] sm:text-4xl text-balance">
                Submit Your Capital &amp; Property Readiness Profile
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4A433D]">
                Select your target market tier to inspect verified Tier 1 capital figures and Tier 1
                / Tier 2 showroom specifications, then complete all applicant and commercial site
                particulars below.
              </p>
            </div>

            {/* Selected Tier Capital Summary inside Application Area */}
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#E6DFD1] pb-3">
                <div>
                  <p className="text-xs font-semibold text-[#8A6522]">
                    {tierInfo.tier} Capital Reference
                  </p>
                  <p className="text-xs text-[#575049]">
                    {tierInfo.available
                      ? 'Supplied approximate breakdown'
                      : 'Pending verified confirmation'}
                  </p>
                </div>
                <span className="rounded-md bg-[#14110F] px-3 py-1 text-xs font-semibold text-[#D4AF63]">
                  {tierInfo.totalApproximate}
                </span>
              </div>

              {tierInfo.available ? (
                <>
                  <ul className="space-y-1.5 text-xs">
                    {tierInfo.rows.map((row) => (
                      <li key={row.label} className="flex items-center justify-between gap-2">
                        <span className="text-[#4A433D]">{row.label}</span>
                        <span className="font-mono font-medium text-[#14110F] tabular-nums">
                          {row.amount}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="rounded-lg border border-[#D4AF63]/70 bg-[#FAF5EA] p-3 text-[11px] leading-relaxed text-[#3A342F]">
                    <p className="font-semibold text-[#14110F]">
                      Listed Sum: {tierInfo.calculatedComponentTotal} vs. Document Stated:{' '}
                      {tierInfo.totalApproximate}
                    </p>
                    <p className="mt-1">
                      {tierInfo.discrepancyNotice}
                    </p>
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#4A433D]">
                  <p className="font-semibold text-[#14110F]">
                    {tierInfo.tier} Investment: To be confirmed
                  </p>
                  <p className="mt-1">{tierInfo.feeSecurityNote}</p>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3 text-[11px] leading-relaxed text-[#4A433D]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6522]" aria-hidden="true" />
                <span>{FEE_AND_SECURITY_DISTINCTION}</span>
              </div>
            </div>

            {/* Tier 1 & Tier 2 Space Summary + Flag */}
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-5 space-y-3">
              <p className="text-xs font-semibold text-[#8A6522]">
                Supplied Showroom &amp; Workshop Specs (Tier 1 &amp; 2)
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DFD1] text-[11px] text-[#6E655E]">
                      <th className="py-1.5 pr-2">Spec</th>
                      <th className="py-1.5 px-2">Tier 1</th>
                      <th className="py-1.5 pl-2">Tier 2</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DFD1]/70">
                    <tr>
                      <td className="py-1.5 pr-2 font-medium text-[#14110F]">Frontage</td>
                      <td className="py-1.5 px-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[0].frontage}
                      </td>
                      <td className="py-1.5 pl-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[1].frontage}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2 font-medium text-[#14110F]">Depth</td>
                      <td className="py-1.5 px-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[0].depth}
                      </td>
                      <td className="py-1.5 pl-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[1].depth}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2 font-medium text-[#14110F]">Showroom</td>
                      <td className="py-1.5 px-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[0].showroom}
                      </td>
                      <td className="py-1.5 pl-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[1].showroom}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2 font-medium text-[#14110F]">Incl. Workshop</td>
                      <td className="py-1.5 px-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[0].totalIncludingWorkshop}
                      </td>
                      <td className="py-1.5 pl-2 font-mono text-[11px]">
                        {SPACE_REQUIREMENTS[1].totalIncludingWorkshop}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-[#D4AF63]/60 bg-[#FAF5EA] p-2.5 text-[11px] leading-relaxed text-[#4A433D]">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6522]"
                  aria-hidden="true"
                />
                <span>{SPACE_INCONSISTENCY_ADVISORY}</span>
              </div>
            </div>

            {/* Privacy & Official Verification Notice */}
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-5">
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6522]" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-[#4A433D] space-y-2">
                  <p className="font-semibold text-[#14110F]">
                    Privacy, Data Security &amp; Official Notice
                  </p>
                  <p>
                    This preliminary enquiry prepares your readiness profile inside this independent
                    portal only. No fees or payments are collected, and submission does not
                    constitute official company approval or showroom allotment.
                  </p>
                  <p>
                    Your contact records are stored privately in Supabase PostgreSQL (never sold or
                    exposed publicly). Please verify all commercial commitments directly with the
                    franchisor before leasing property or remitting funds.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form or Confirmation Receipt */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              {receipt ? (
                <div role="status" className="space-y-6">
                  <div className="flex items-start gap-3 border-b border-[#E6DFD1] pb-5">
                    <CheckCircle2
                      className="mt-0.5 h-6 w-6 shrink-0 text-[#8A6522]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#8A6522]">Enquiry Recorded</p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-[#14110F]">
                        Reference ID: <span className="font-mono">{receipt.referenceId}</span>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4A433D]">
                        {receipt.message}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                    <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5">
                      <dt className="text-xs text-[#6E655E]">Applicant Name</dt>
                      <dd className="mt-1 font-medium text-[#14110F]">{receipt.summary.name}</dd>
                    </div>
                    <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5">
                      <dt className="text-xs text-[#6E655E]">Preferred Market</dt>
                      <dd className="mt-1 font-medium text-[#14110F]">
                        {receipt.summary.city}, {receipt.summary.state}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5">
                      <dt className="text-xs text-[#6E655E]">Preferred Tier</dt>
                      <dd className="mt-1 font-medium text-[#14110F]">
                        {receipt.summary.preferredTier || receipt.summary.investmentCategory}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5">
                      <dt className="text-xs text-[#6E655E]">Investment Capacity</dt>
                      <dd className="mt-1 font-medium text-[#14110F]">
                        {receipt.summary.investmentCapacity || receipt.summary.investmentCategory}
                      </dd>
                    </div>
                    {receipt.summary.availableCommercialProperty && (
                      <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5 sm:col-span-2">
                        <dt className="text-xs text-[#6E655E]">Property &amp; Workshop Profile</dt>
                        <dd className="mt-1 text-xs font-medium text-[#14110F] leading-relaxed">
                          {receipt.summary.availableCommercialProperty} ·{' '}
                          {receipt.summary.availableShowroomAreaSqFt} ·{' '}
                          {receipt.summary.propertyLocation} · Workshop:{' '}
                          {receipt.summary.workshopAvailability}
                        </dd>
                      </div>
                    )}
                    {receipt.summary.additionalNotes && (
                      <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5 sm:col-span-2">
                        <dt className="text-xs text-[#6E655E]">Additional Property / Frontage Notes</dt>
                        <dd className="mt-1 text-xs font-medium text-[#14110F] leading-relaxed">
                          {receipt.summary.additionalNotes}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Post-Submission Document Upload Choice (Optional) */}
                  <div className="rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] p-5 space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#14110F]">
                          Supporting Document Submission (Optional)
                        </p>
                        <p className="mt-1 text-xs text-[#575049]">
                          Your enquiry is recorded. Choose whether to upload documents now or return
                          later via the Customer Document Portal.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPostSubmitDocChoice('upload_now')}
                          className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            postSubmitDocChoice === 'upload_now'
                              ? 'bg-[#14110F] text-[#D4AF63]'
                              : 'border border-[#14110F] bg-[#14110F] text-[#D4AF63] hover:bg-[#2A2521]'
                          }`}
                        >
                          Upload Supporting Documents
                        </button>
                        <button
                          type="button"
                          onClick={() => setPostSubmitDocChoice('later')}
                          className={`min-h-[40px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            postSubmitDocChoice === 'later'
                              ? 'border-[#8A6522] bg-white text-[#8A6522]'
                              : 'border-[#D8CFC0] bg-white text-[#14110F] hover:border-[#8A6522]'
                          }`}
                        >
                          Upload Documents Later
                        </button>
                      </div>
                    </div>

                    {postSubmitDocChoice === 'later' && (
                      <div className="rounded-lg border border-[#D4AF63]/50 bg-white p-4 text-xs leading-relaxed text-[#4A433D] space-y-2">
                        <p>
                          You can upload or replace supporting documents anytime using your{' '}
                          <strong className="font-mono text-[#14110F]">
                            {receipt.referenceId}
                          </strong>{' '}
                          Reference ID and Registered Mobile Number inside the Customer Document
                          Portal.
                        </p>
                        {onNavigate && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(
                                `/customer-login?ref=${encodeURIComponent(receipt.referenceId)}`
                              )
                            }
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#8A6522] bg-[#FAF5EA] px-3.5 py-1.5 text-xs font-semibold text-[#8A6522] hover:bg-[#F4EBD7] cursor-pointer"
                          >
                            Open Customer Document Portal
                          </button>
                        )}
                      </div>
                    )}

                    {postSubmitDocChoice === 'upload_now' &&
                      receipt.uploadToken &&
                      isSupabaseConfigured && (
                        <div className="space-y-3 border-t border-[#E6DFD1] pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-[#575049]">
                              Attach copies from the 8 approved documents (PDF, JPEG, PNG, or 360°
                              site video MP4, max 10 MB per file).
                            </p>
                            {onNavigate && (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate(
                                    `/customer-login?ref=${encodeURIComponent(receipt.referenceId)}`
                                  )
                                }
                                className="text-xs font-semibold text-[#8A6522] underline underline-offset-4 hover:text-[#14110F] cursor-pointer"
                              >
                                Track All 8 Categories &amp; Statuses
                              </button>
                            )}
                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <select
                              aria-label="Document category"
                              value={selectedDocType}
                              onChange={(e) => setSelectedDocType(e.target.value)}
                              className="min-h-[44px] flex-1 rounded-lg border border-[#D8CFC0] bg-white px-3 py-1.5 text-xs text-[#14110F]"
                            >
                              {SUPPORTING_DOC_TYPES.map((dt) => (
                                <option key={dt} value={dt}>
                                  {dt}
                                </option>
                              ))}
                            </select>

                            <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#14110F] px-4 py-2 text-xs font-semibold text-[#D4AF63] hover:bg-[#2A2521]">
                              {uploadingDoc ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                  <span>Uploading...</span>
                                </>
                              ) : (
                                <>
                                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Select &amp; Upload File</span>
                                </>
                              )}
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png,.mp4,application/pdf,image/jpeg,image/png,video/mp4"
                                disabled={uploadingDoc}
                                onChange={(e) => void handleDocumentUpload(e)}
                                className="sr-only"
                              />
                            </label>
                          </div>

                          {uploadError && (
                            <p role="alert" className="text-xs text-[#7C1D26]">
                              {uploadError}
                            </p>
                          )}

                          {uploadedDocs.length > 0 && (
                            <ul className="space-y-1.5 pt-1 text-xs text-[#2A2521]">
                              {uploadedDocs.map((d) => (
                                <li key={d.id} className="flex items-center gap-2">
                                  <CheckCircle2
                                    className="h-3.5 w-3.5 shrink-0 text-[#8A6522]"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    <strong>{d.documentType}:</strong> {d.originalFilename}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                    {postSubmitDocChoice === 'upload_now' &&
                      (!receipt.uploadToken || !isSupabaseConfigured) &&
                      onNavigate && (
                        <div className="border-t border-[#E6DFD1] pt-3 text-xs text-[#4A433D]">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(
                                `/customer-login?ref=${encodeURIComponent(receipt.referenceId)}`
                              )
                            }
                            className="inline-flex min-h-[38px] items-center rounded-lg bg-[#14110F] px-4 py-2 text-xs font-semibold text-[#D4AF63] hover:bg-[#2A2521] cursor-pointer"
                          >
                            Continue to Customer Document Portal
                          </button>
                        </div>
                      )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E6DFD1] pt-5">
                    <p className="text-xs text-[#6E655E]">
                      Recorded on{' '}
                      <span className="font-mono tabular-nums">
                        {new Date(receipt.createdAt).toLocaleString()}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleStartNewEnquiry}
                      className="min-h-[44px] rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#14110F] hover:border-[#8A6522] transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handleSubmit(e)}
                  onFocus={handleFormFocus}
                  noValidate
                  className="space-y-5"
                >
                  {!isSupabaseConfigured && (
                    <div className="rounded-lg border border-[#D4AF63]/50 bg-[#FAF5EA] px-4 py-3 text-xs leading-relaxed text-[#4A433D]">
                      <strong className="text-[#14110F]">Preview Notice:</strong> Connect{' '}
                      <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                      <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to enable permanent
                      Supabase PostgreSQL enquiry storage and private document uploads.
                    </div>
                  )}

                  {/* Anti-spam honeypot field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="enquiry-company-website">Leave this field empty</label>
                    <input
                      id="enquiry-company-website"
                      name="companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Interactive Tier Selector */}
                  <div>
                    <span className="block text-xs font-semibold text-[#14110F]">
                      Preferred Tier <span className="text-[#7C1D26]">*</span>
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Preferred Tier"
                      className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                    >
                      {(['Tier 1', 'Tier 2', 'Tier 3'] as TierKey[]).map((tier) => {
                        const selected = values.preferredTier === tier;
                        const labelAmount =
                          tier === 'Tier 1' ? '₹7,35,70,000 / ₹7.5 Cr*' : 'To be confirmed';
                        return (
                          <button
                            key={tier}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => updateField('preferredTier', tier)}
                            className={`flex min-h-[52px] flex-col items-start justify-center rounded-lg border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#14110F] bg-[#14110F] text-white'
                                : 'border-[#D8CFC0] bg-[#FAF8F5] text-[#14110F] hover:border-[#8A6522]'
                            }`}
                          >
                            <span
                              className={`text-xs font-semibold ${
                                selected ? 'text-[#D4AF63]' : 'text-[#14110F]'
                              }`}
                            >
                              {tier}
                            </span>
                            <span
                              className={`mt-0.5 text-[11px] ${
                                selected ? 'text-[#D8CFC0]' : 'text-[#575049]'
                              }`}
                            >
                              {labelAmount}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {fieldErrors.preferredTier && (
                      <p role="alert" className="mt-1 text-xs text-[#7C1D26]">
                        {fieldErrors.preferredTier}
                      </p>
                    )}
                  </div>

                  {/* Applicant Name & Mobile */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Full Name <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'err-name' : undefined}
                        placeholder="Applicant or firm name"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF63]/45"
                      />
                      {fieldErrors.name && (
                        <p id="err-name" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-mobile"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Mobile Number <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-mobile"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={values.mobile}
                        onChange={(e) => updateField('mobile', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.mobile)}
                        aria-describedby={fieldErrors.mobile ? 'err-mobile' : undefined}
                        placeholder="10-digit Indian mobile number"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.mobile && (
                        <p id="err-mobile" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.mobile}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email & Investment Capacity */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Email <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'err-email' : undefined}
                        placeholder="name@example.com"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.email && (
                        <p id="err-email" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-capacity"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Investment Capacity <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-capacity"
                        type="text"
                        required
                        list="investment-capacity-datalist"
                        value={values.investmentCapacity}
                        onChange={(e) => updateField('investmentCapacity', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.investmentCapacity)}
                        aria-describedby={
                          fieldErrors.investmentCapacity ? 'err-capacity' : undefined
                        }
                        placeholder="e.g. ₹7.5 Crore / Self-funded + Finance"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      <datalist id="investment-capacity-datalist">
                        {INVESTMENT_CAPACITY_PRESETS.map((opt) => (
                          <option key={opt} value={opt} />
                        ))}
                      </datalist>
                      {fieldErrors.investmentCapacity && (
                        <p id="err-capacity" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.investmentCapacity}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Preferred City & State */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-city"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Preferred City <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-city"
                        type="text"
                        required
                        value={values.city}
                        onChange={(e) => updateField('city', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.city)}
                        aria-describedby={fieldErrors.city ? 'err-city' : undefined}
                        placeholder="e.g. Udaipur"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.city && (
                        <p id="err-city" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.city}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-state"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        State <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-state"
                        type="text"
                        required
                        value={values.state}
                        onChange={(e) => updateField('state', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.state)}
                        aria-describedby={fieldErrors.state ? 'err-state' : undefined}
                        placeholder="e.g. Rajasthan"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.state && (
                        <p id="err-state" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.state}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Available Commercial Property & Showroom Area */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-property-status"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Available Commercial Property <span className="text-[#7C1D26]">*</span>
                      </label>
                      <select
                        id="enquiry-property-status"
                        required
                        value={values.availableCommercialProperty}
                        onChange={(e) =>
                          updateField('availableCommercialProperty', e.target.value)
                        }
                        aria-invalid={Boolean(fieldErrors.availableCommercialProperty)}
                        aria-describedby={
                          fieldErrors.availableCommercialProperty ? 'err-property-status' : undefined
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      >
                        <option value="">Select property status</option>
                        {COMMERCIAL_PROPERTY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.availableCommercialProperty && (
                        <p
                          id="err-property-status"
                          role="alert"
                          className="mt-1 text-xs text-[#7C1D26]"
                        >
                          {fieldErrors.availableCommercialProperty}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-area"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Available Showroom Area (Sq. Ft.) <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-area"
                        type="text"
                        required
                        value={values.availableShowroomAreaSqFt}
                        onChange={(e) =>
                          updateField('availableShowroomAreaSqFt', e.target.value)
                        }
                        aria-invalid={Boolean(fieldErrors.availableShowroomAreaSqFt)}
                        aria-describedby={
                          fieldErrors.availableShowroomAreaSqFt ? 'err-area' : undefined
                        }
                        placeholder="e.g. 4,200 Sq. Ft. (or Identifying)"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.availableShowroomAreaSqFt && (
                        <p id="err-area" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.availableShowroomAreaSqFt}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Property Location & Workshop Availability */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-location"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Property Location <span className="text-[#7C1D26]">*</span>
                      </label>
                      <input
                        id="enquiry-location"
                        type="text"
                        required
                        value={values.propertyLocation}
                        onChange={(e) => updateField('propertyLocation', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.propertyLocation)}
                        aria-describedby={
                          fieldErrors.propertyLocation ? 'err-location' : undefined
                        }
                        placeholder="e.g. Main Market / High Street / Mall"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.propertyLocation && (
                        <p id="err-location" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.propertyLocation}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-workshop"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Workshop Availability <span className="text-[#7C1D26]">*</span>
                      </label>
                      <select
                        id="enquiry-workshop"
                        required
                        value={values.workshopAvailability}
                        onChange={(e) => updateField('workshopAvailability', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.workshopAvailability)}
                        aria-describedby={
                          fieldErrors.workshopAvailability ? 'err-workshop' : undefined
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      >
                        <option value="">Select workshop availability</option>
                        {WORKSHOP_AVAILABILITY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.workshopAvailability && (
                        <p id="err-workshop" role="alert" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.workshopAvailability}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Optional Frontage / Additional Notes */}
                  <div>
                    <label
                      htmlFor="enquiry-notes"
                      className="block text-xs font-semibold text-[#14110F]"
                    >
                      Additional Property / Frontage Notes{' '}
                      <span className="font-normal text-[#6E655E]">(Optional)</span>
                    </label>
                    <textarea
                      id="enquiry-notes"
                      rows={2}
                      maxLength={300}
                      value={values.additionalNotes}
                      onChange={(e) => updateField('additionalNotes', e.target.value)}
                      placeholder="Frontage width, depth in sq. ft., floor configuration, or timeline..."
                      className="mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Applicant Consent & Privacy Box */}
                  <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-4 space-y-3">
                    <div className="flex items-start gap-2 text-xs text-[#4A433D]">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]"
                        aria-hidden="true"
                      />
                      <div className="space-y-1.5 leading-relaxed">
                        <p>
                          <strong className="text-[#14110F]">Applicant Privacy Notice:</strong> Your
                          enquiry and property details are encrypted in transit, stored privately in
                          Supabase PostgreSQL for preliminary readiness review only, and are never
                          sold or shared with third-party marketers.
                        </p>
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                          <a
                            href="/privacy-policy"
                            onClick={(e) => handlePolicyLinkClick(e, '/privacy-policy')}
                            className="font-semibold text-[#7C1D26] underline underline-offset-2 hover:text-[#14110F]"
                          >
                            Privacy Policy
                          </a>
                          <a
                            href="/terms-and-conditions"
                            onClick={(e) => handlePolicyLinkClick(e, '/terms-and-conditions')}
                            className="font-semibold text-[#7C1D26] underline underline-offset-2 hover:text-[#14110F]"
                          >
                            Terms &amp; Conditions
                          </a>
                          <a
                            href="/disclaimer"
                            onClick={(e) => handlePolicyLinkClick(e, '/disclaimer')}
                            className="font-semibold text-[#7C1D26] underline underline-offset-2 hover:text-[#14110F]"
                          >
                            Disclaimer
                          </a>
                          <a
                            href="/refund-and-cancellation-policy"
                            onClick={(e) =>
                              handlePolicyLinkClick(e, '/refund-and-cancellation-policy')
                            }
                            className="font-semibold text-[#7C1D26] underline underline-offset-2 hover:text-[#14110F]"
                          >
                            Refund &amp; Cancellation Policy
                          </a>
                          <a
                            href="/contact-and-grievance"
                            onClick={(e) => handlePolicyLinkClick(e, '/contact-and-grievance')}
                            className="font-semibold text-[#7C1D26] underline underline-offset-2 hover:text-[#14110F]"
                          >
                            Contact &amp; Grievance Info
                          </a>
                        </p>
                      </div>
                    </div>

                    <label htmlFor="enquiry-terms" className="flex items-start gap-3 cursor-pointer">
                      <input
                        id="enquiry-terms"
                        type="checkbox"
                        required
                        checked={values.acknowledgedTerms}
                        onChange={(e) => updateField('acknowledgedTerms', e.target.checked)}
                        aria-invalid={Boolean(fieldErrors.acknowledgedTerms)}
                        aria-describedby={
                          fieldErrors.acknowledgedTerms ? 'err-terms' : undefined
                        }
                        className="mt-1 h-4 w-4 shrink-0 rounded border-[#C7BDAF] accent-[#14110F]"
                      />
                      <span className="text-xs leading-relaxed text-[#4A433D]">
                        I have read and agree to the{' '}
                        <a
                          href="/privacy-policy"
                          onClick={(e) => handlePolicyLinkClick(e, '/privacy-policy')}
                          className="font-semibold text-[#7C1D26] underline underline-offset-2"
                        >
                          Privacy Policy
                        </a>{' '}
                        and{' '}
                        <a
                          href="/terms-and-conditions"
                          onClick={(e) => handlePolicyLinkClick(e, '/terms-and-conditions')}
                          className="font-semibold text-[#7C1D26] underline underline-offset-2"
                        >
                          Terms &amp; Conditions
                        </a>
                        , consent to storing my enquiry details in Supabase for preliminary review,
                        and understand this independent portal collects no payments and does not
                        guarantee franchise approval or showroom allotment.{' '}
                        <span className="text-[#7C1D26]">*</span>
                      </span>
                    </label>
                    {fieldErrors.acknowledgedTerms && (
                      <p id="err-terms" role="alert" className="text-xs text-[#7C1D26]">
                        {fieldErrors.acknowledgedTerms}
                      </p>
                    )}
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-[#7C1D26]/35 bg-[#7C1D26]/5 px-4 py-3 text-xs text-[#7C1D26]"
                    >
                      {serverError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#14110F] px-6 py-3 text-sm font-semibold text-[#D4AF63] transition-colors hover:bg-[#2A2521] disabled:opacity-55 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Recording Preliminary Application...</span>
                      </>
                    ) : (
                      <span>Submit Preliminary Application</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
