import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, Loader2, Upload } from 'lucide-react';
import type { AssistantApplicantContext } from './EnquiryAssistant';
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
  investmentCategory: string;
  showroomDetails: string;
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
  };
  message: string;
}

interface FranchiseEnquiryFormProps {
  onContextUpdate: (ctx: AssistantApplicantContext) => void;
}

const INVESTMENT_OPTIONS = [
  'Tier 1 (Approx. ₹7.5 Crore)',
  'Tier 2 (Approx. ₹2.5 Crore)',
  'Tier 3 (NA — Awaiting Confirmation)',
];

const SUPPORTING_DOC_TYPES = [
  'Aadhaar / Voter ID / Driving Licence',
  'PAN Card',
  'Proposed Showroom Land Documents',
  'Last Educational Qualification Certificate',
  'Bank Statement (Minimum 3 Months)',
  'Income Tax Return (Last 2 Years)',
  'Passport-Size Photograph',
  '360-Degree Showroom Site Video (MP4)',
];

const RECEIPT_STORAGE_KEY = 'kj_franchise_submitted_receipt_v1';

const EMPTY_FORM: FranchiseEnquiryFormValues = {
  name: '',
  mobile: '',
  email: '',
  city: '',
  state: '',
  investmentCategory: '',
  showroomDetails: '',
  acknowledgedTerms: false,
};

function generateSubmissionKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function validateForm(values: FranchiseEnquiryFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = values.name.trim();
  const digits = values.mobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '');
  const email = values.email.trim();
  const city = values.city.trim();
  const state = values.state.trim();
  const showroomDetails = values.showroomDetails.trim();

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
    errors.city = 'Please enter your proposed city or district.';
  }
  if (state.length < 2) {
    errors.state = 'Please enter your state.';
  }
  if (!INVESTMENT_OPTIONS.includes(values.investmentCategory)) {
    errors.investmentCategory = 'Please choose an investment category.';
  }
  if (showroomDetails.length < 15) {
    errors.showroomDetails =
      'Please describe your proposed showroom location, area, and property status (at least 15 characters).';
  }
  if (!values.acknowledgedTerms) {
    errors.acknowledgedTerms =
      'Please acknowledge that this enquiry is for preliminary review only.';
  }
  return errors;
}

export const FranchiseEnquiryForm: React.FC<FranchiseEnquiryFormProps> = ({ onContextUpdate }) => {
  const [values, setValues] = useState<FranchiseEnquiryFormValues>(EMPTY_FORM);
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (receipt) {
      onContextUpdate({
        name: receipt.summary.name,
        city: receipt.summary.city,
        state: receipt.summary.state,
        investmentCategory: receipt.summary.investmentCategory,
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
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    setServerError(null);
    onContextUpdate({
      name: nextValues.name.trim() || undefined,
      city: nextValues.city.trim() || undefined,
      state: nextValues.state.trim() || undefined,
      investmentCategory: nextValues.investmentCategory || undefined,
      propertyDetails: nextValues.showroomDetails.trim() || undefined,
      referenceId: receipt?.referenceId,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors = validateForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setServerError('Please review and complete the highlighted fields.');
      return;
    }

    if (!isSupabaseConfigured) {
      setServerError(
        'Supabase project credentials (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) are not configured in this preview environment yet. Official applications may be submitted directly at https://www.kalyanjewellers.net/franchising.php.'
      );
      return;
    }

    setIsSubmitting(true);
    setServerError(null);
    setFieldErrors({});

    try {
      const response = await fetch(getEdgeFunctionUrl('submit-enquiry'), {
        method: 'POST',
        headers: getSupabaseAnonHeaders(),
        body: JSON.stringify({
          ...values,
          submissionKey,
          companyWebsite: honeypot,
        }),
      });

      const data = (await response.json()) as {
        enquiryId?: string;
        referenceId?: string;
        createdAt?: string;
        uploadToken?: string;
        summary?: SubmittedReceipt['summary'];
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        throw new Error(data.error || 'Could not record your enquiry. Please check your entries.');
      }

      if (!data.referenceId || !data.summary) {
        throw new Error('Unexpected response from server while recording enquiry.');
      }

      const confirmed: SubmittedReceipt = {
        enquiryId: data.enquiryId,
        referenceId: data.referenceId,
        createdAt: data.createdAt || new Date().toISOString(),
        uploadToken: data.uploadToken,
        summary: data.summary,
        message:
          data.message ||
          'Your preliminary franchise enquiry has been recorded in Supabase for review.',
      };

      setReceipt(confirmed);
      trackEvent('enquiry_submit', {
        category: confirmed.summary.investmentCategory,
        state: confirmed.summary.state,
      });
      try {
        // Persist non-sensitive confirmation summary only (keep signed upload token in memory)
        const { uploadToken: _omitToken, ...persistable } = confirmed;
        localStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(persistable));
      } catch {
        // Ignore storage errors
      }

      onContextUpdate({
        name: confirmed.summary.name,
        city: confirmed.summary.city,
        state: confirmed.summary.state,
        investmentCategory: confirmed.summary.investmentCategory,
        propertyDetails: values.showroomDetails.trim(),
        referenceId: confirmed.referenceId,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try again.';
      setServerError(msg);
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
      const signRes = await fetch(getEdgeFunctionUrl('create-upload-url'), {
        method: 'POST',
        headers: getSupabaseAnonHeaders(),
        body: JSON.stringify({
          uploadToken: receipt.uploadToken,
          documentType: selectedDocType,
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
        }),
      });

      const signData = (await signRes.json()) as {
        documentId?: string;
        path?: string;
        token?: string;
        error?: string;
      };

      if (!signRes.ok || !signData.path || !signData.token || !signData.documentId) {
        throw new Error(signData.error || 'Unable to authorize document upload.');
      }

      const { error: uploadErr } = await supabase.storage
        .from('franchise-documents')
        .uploadToSignedUrl(signData.path, signData.token, file, {
          contentType: file.type,
        });

      if (uploadErr) {
        throw new Error(uploadErr.message || 'Storage upload failed.');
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
      setUploadError(err instanceof Error ? err.message : 'Document upload failed.');
    } finally {
      setUploadingDoc(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleStartNewEnquiry = () => {
    setReceipt(null);
    setValues(EMPTY_FORM);
    setFieldErrors({});
    setServerError(null);
    setUploadedDocs([]);
    setUploadError(null);
    setSubmissionKey(generateSubmissionKey());
    try {
      localStorage.removeItem(RECEIPT_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    onContextUpdate({});
  };

  return (
    <section id="enquiry-form" className="bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Guidance Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-[#8A6522]">
                Preliminary Franchise Enquiry
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F] sm:text-4xl text-balance">
                Submit Your Proposed Location Details
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4A433D]">
                Share your contact details, proposed city, investment category, and showroom site
                particulars. Submitted enquiries are validated and stored with a unique portal
                reference number to avoid duplicate records.
              </p>

              <div className="mt-8 rounded-xl border border-[#E6DFD1] bg-white p-6">
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6522]" aria-hidden="true" />
                  <div className="text-xs leading-relaxed text-[#4A433D] space-y-2">
                    <p className="font-semibold text-[#14110F]">
                      Privacy &amp; Official Verification Notice
                    </p>
                    <p>
                      Recording an enquiry here prepares your readiness summary inside this
                      independent portal only. It does not constitute an official Kalyan Jewellers
                      application, site approval, or franchise allotment.
                    </p>
                    <p>
                      Your contact details are never sold or displayed publicly. For authoritative
                      company applications, always submit directly at{' '}
                      <a
                        href="https://www.kalyanjewellers.net/franchising.php"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#7C1D26] underline underline-offset-2"
                      >
                        kalyanjewellers.net/franchising.php
                      </a>
                      .
                    </p>
                  </div>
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
                      <p className="text-xs font-semibold text-[#8A6522]">
                        Enquiry Recorded
                      </p>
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
                      <dt className="text-xs text-[#6E655E]">Proposed Market</dt>
                      <dd className="mt-1 font-medium text-[#14110F]">
                        {receipt.summary.city}, {receipt.summary.state}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3.5 sm:col-span-2">
                      <dt className="text-xs text-[#6E655E]">Investment Category</dt>
                      <dd className="mt-1 font-medium text-[#14110F]">
                        {receipt.summary.investmentCategory}
                      </dd>
                    </div>
                  </dl>

                  {receipt.uploadToken && isSupabaseConfigured && (
                    <div className="rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] p-5 space-y-3">
                      <div>
                        <p className="text-xs font-semibold text-[#14110F]">
                          Optional: Upload Supporting Documents (Private Supabase Storage)
                        </p>
                        <p className="mt-1 text-xs text-[#575049]">
                          Attach scanned copies from the 8 approved documents (PDF, JPEG, PNG, or
                          360° site video MP4, max 10 MB per file).
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <select
                          aria-label="Document category"
                          value={selectedDocType}
                          onChange={(e) => setSelectedDocType(e.target.value)}
                          className="min-h-[40px] flex-1 rounded-lg border border-[#D8CFC0] bg-white px-3 py-1.5 text-xs text-[#14110F]"
                        >
                          {SUPPORTING_DOC_TYPES.map((dt) => (
                            <option key={dt} value={dt}>
                              {dt}
                            </option>
                          ))}
                        </select>

                        <label className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#14110F] px-4 py-2 text-xs font-semibold text-[#D4AF63] hover:bg-[#2A2521]">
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
                      className="min-h-[40px] rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#14110F] hover:border-[#8A6522] transition-colors cursor-pointer"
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
                  {/* Anti-spam honeypot field (hidden from assistive tech and human visitors) */}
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
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.name && (
                        <p id="err-name" className="mt-1 text-xs text-[#7C1D26]">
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
                        placeholder="10-digit mobile number"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.mobile && (
                        <p id="err-mobile" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.mobile}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Email Address <span className="text-[#7C1D26]">*</span>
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
                        <p id="err-email" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-investment"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        Investment Category <span className="text-[#7C1D26]">*</span>
                      </label>
                      <select
                        id="enquiry-investment"
                        required
                        value={values.investmentCategory}
                        onChange={(e) => updateField('investmentCategory', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.investmentCategory)}
                        aria-describedby={
                          fieldErrors.investmentCategory ? 'err-investment' : undefined
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                      >
                        <option value="">Select investment tier</option>
                        {INVESTMENT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.investmentCategory && (
                        <p id="err-investment" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.investmentCategory}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-city"
                        className="block text-xs font-semibold text-[#14110F]"
                      >
                        City / District <span className="text-[#7C1D26]">*</span>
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
                        <p id="err-city" className="mt-1 text-xs text-[#7C1D26]">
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
                        <p id="err-state" className="mt-1 text-xs text-[#7C1D26]">
                          {fieldErrors.state}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-showroom"
                      className="block text-xs font-semibold text-[#14110F]"
                    >
                      Proposed Showroom Details <span className="text-[#7C1D26]">*</span>
                    </label>
                    <textarea
                      id="enquiry-showroom"
                      rows={3}
                      required
                      maxLength={600}
                      value={values.showroomDetails}
                      onChange={(e) => updateField('showroomDetails', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.showroomDetails)}
                      aria-describedby={fieldErrors.showroomDetails ? 'err-showroom' : undefined}
                      placeholder="Specify market/mall/city-centre area, owned or leased status, approximate sq. ft., and frontage."
                      className="mt-1.5 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                    />
                    {fieldErrors.showroomDetails && (
                      <p id="err-showroom" className="mt-1 text-xs text-[#7C1D26]">
                        {fieldErrors.showroomDetails}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="enquiry-terms" className="flex items-start gap-3 cursor-pointer">
                      <input
                        id="enquiry-terms"
                        type="checkbox"
                        checked={values.acknowledgedTerms}
                        onChange={(e) => updateField('acknowledgedTerms', e.target.checked)}
                        aria-invalid={Boolean(fieldErrors.acknowledgedTerms)}
                        aria-describedby={
                          fieldErrors.acknowledgedTerms ? 'err-terms' : undefined
                        }
                        className="mt-0.5 h-4 w-4 rounded border-[#C7BDAF] accent-[#14110F]"
                      />
                      <span className="text-xs leading-relaxed text-[#4A433D]">
                        I understand this submission records a preliminary franchise enquiry for
                        review and does not guarantee eligibility, showroom approval, or franchise
                        allotment.
                      </span>
                    </label>
                    {fieldErrors.acknowledgedTerms && (
                      <p id="err-terms" className="mt-1 text-xs text-[#7C1D26]">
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
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#14110F] px-6 py-3 text-sm font-semibold text-[#D4AF63] transition-colors hover:bg-[#2A2521] disabled:opacity-55 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Recording Enquiry...</span>
                      </>
                    ) : (
                      <span>Submit Preliminary Enquiry</span>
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
