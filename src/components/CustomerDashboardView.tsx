import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileText,
  History,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORY_HINTS,
  DOCUMENT_STATUS_BADGE_CLASSES,
  DOCUMENT_STATUS_LABELS,
  MAX_DOCUMENT_SIZE_BYTES,
  type ApprovedDocumentCategory,
} from '../data/documentCategories';
import {
  classifyCustomerHttpError,
  classifyCustomerTransportError,
  customerEdgeFetch,
  type CustomerDashboardPayload,
  type CustomerSessionState,
  type DocumentChecklistItem,
} from '../lib/customerSession';
import {
  getEdgeFunctionUrl,
  getSupabaseAnonHeaders,
  supabase,
} from '../lib/supabase';

interface CustomerDashboardViewProps {
  session: CustomerSessionState | null;
  onNavigate: (path: string) => void;
  onSignOut: () => void;
}

interface UploadProgressState {
  category: ApprovedDocumentCategory;
  percent: number;
  label: string;
}

const ALLOWED_MIME_SET = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'video/mp4',
]);

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const CustomerDashboardView: React.FC<CustomerDashboardViewProps> = ({
  session,
  onNavigate,
  onSignOut,
}) => {
  const [dashboard, setDashboard] = useState<CustomerDashboardPayload | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<UploadProgressState | null>(null);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<Record<string, boolean>>({});
  const [showAllActivity, setShowAllActivity] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!session?.sessionToken) return;
    setIsLoading(true);
    setPageError(null);
    try {
      const { ok, status, data } = await customerEdgeFetch(
        getEdgeFunctionUrl('customer-documents'),
        {
          method: 'POST',
          headers: {
            ...getSupabaseAnonHeaders(),
            'x-customer-session': session.sessionToken,
          },
          body: JSON.stringify({ action: 'list' }),
        }
      );

      if (status === 401) {
        onSignOut();
        setPageError(
          classifyCustomerHttpError(
            status,
            data,
            'Your session expired. Please sign in again.'
          )
        );
        return;
      }

      if (!ok || !data.documents || !data.summary) {
        setPageError(
          classifyCustomerHttpError(status, data, 'Unable to load your document status checklist.')
        );
        return;
      }

      setDashboard(data as unknown as CustomerDashboardPayload);
    } catch (err: unknown) {
      setPageError(await classifyCustomerTransportError(err, 'customer-documents'));
    } finally {
      setIsLoading(false);
    }
  }, [session?.sessionToken, onSignOut]);

  useEffect(() => {
    if (session?.sessionToken) {
      void loadDashboard();
    } else {
      setDashboard(null);
    }
  }, [session?.sessionToken, loadDashboard]);

  const handleFileSelected = async (
    item: DocumentChecklistItem,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !session?.sessionToken) return;

    setPageError(null);
    setPageSuccess(null);

    if (file.size <= 0 || file.size > MAX_DOCUMENT_SIZE_BYTES) {
      setPageError(
        `"${file.name}" exceeds the 10 MB maximum file size limit (selected size: ${formatFileSize(
          file.size
        )}).`
      );
      return;
    }

    const normalizedType = file.type.toLowerCase();
    if (!ALLOWED_MIME_SET.has(normalizedType)) {
      setPageError(
        `Unsupported file format for "${file.name}". Please upload PDF, JPG/JPEG, PNG, or MP4.`
      );
      return;
    }

    if (!supabase) {
      setPageError('Supabase storage client is not initialized in this environment.');
      return;
    }

    setUploadState({
      category: item.category,
      percent: 20,
      label: 'Preparing secure upload slot...',
    });

    try {
      const { ok, status, data } = await customerEdgeFetch(
        getEdgeFunctionUrl('customer-documents'),
        {
          method: 'POST',
          headers: {
            ...getSupabaseAnonHeaders(),
            'x-customer-session': session.sessionToken,
          },
          body: JSON.stringify({
            action: 'create_upload_url',
            documentType: item.category,
            filename: file.name,
            mimeType: normalizedType,
            sizeBytes: file.size,
          }),
        }
      );

      if (status === 401) {
        onSignOut();
        setPageError('Your session expired. Please sign in again to upload documents.');
        return;
      }

      if (
        !ok ||
        typeof data.path !== 'string' ||
        typeof data.token !== 'string' ||
        typeof data.uploadConfirmToken !== 'string'
      ) {
        setPageError(
          classifyCustomerHttpError(status, data, 'Could not authorize document upload.')
        );
        return;
      }

      setUploadState({
        category: item.category,
        percent: 55,
        label: 'Uploading file to encrypted storage...',
      });

      const { error: storageErr } = await supabase.storage
        .from('franchise-documents')
        .uploadToSignedUrl(data.path, data.token, file, {
          contentType: normalizedType,
        });

      if (storageErr) {
        setPageError(
          storageErr.message || 'Storage upload failed. Please check your connection and try again.'
        );
        return;
      }

      setUploadState({
        category: item.category,
        percent: 85,
        label: 'Recording version and updating checklist...',
      });

      const confirmRes = await customerEdgeFetch(getEdgeFunctionUrl('customer-documents'), {
        method: 'POST',
        headers: {
          ...getSupabaseAnonHeaders(),
          'x-customer-session': session.sessionToken,
        },
        body: JSON.stringify({
          action: 'confirm_upload',
          uploadConfirmToken: data.uploadConfirmToken,
        }),
      });

      if (!confirmRes.ok) {
        setPageError(
          classifyCustomerHttpError(
            confirmRes.status,
            confirmRes.data,
            'File uploaded to storage, but checklist confirmation failed. Please refresh.'
          )
        );
        return;
      }

      setUploadState({
        category: item.category,
        percent: 100,
        label: 'Upload verified.',
      });

      if (confirmRes.data.dashboard) {
        setDashboard(confirmRes.data.dashboard as unknown as CustomerDashboardPayload);
      } else {
        await loadDashboard();
      }

      const wasReplaced = item.currentDocument !== null;
      setPageSuccess(
        wasReplaced
          ? `Uploaded a new version for "${item.category}". Status reset to UPLOADED for review.`
          : `"${item.category}" uploaded successfully and awaiting review.`
      );
    } catch (err: unknown) {
      setPageError(await classifyCustomerTransportError(err, 'customer-documents'));
    } finally {
      window.setTimeout(() => setUploadState(null), 450);
    }
  };

  const handleViewDownload = async (documentId: string) => {
    if (!session?.sessionToken) return;
    setDownloadingDocId(documentId);
    setPageError(null);
    try {
      const { ok, status, data } = await customerEdgeFetch(
        getEdgeFunctionUrl('customer-documents'),
        {
          method: 'POST',
          headers: {
            ...getSupabaseAnonHeaders(),
            'x-customer-session': session.sessionToken,
          },
          body: JSON.stringify({
            action: 'get_download_url',
            documentId,
          }),
        }
      );

      if (!ok || typeof data.signedUrl !== 'string') {
        setPageError(
          classifyCustomerHttpError(status, data, 'Unable to generate temporary document link.')
        );
        return;
      }

      const link = document.createElement('a');
      link.href = data.signedUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    } catch (err: unknown) {
      setPageError(await classifyCustomerTransportError(err, 'customer-documents'));
    } finally {
      setDownloadingDocId(null);
    }
  };

  if (!session) {
    return (
      <section className="mx-auto max-w-xl px-6 py-16">
        <div className="rounded-2xl border border-[#E6DFD1] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#14110F] text-[#D4AF63]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-semibold text-[#14110F]">
            Customer Sign-In Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4A433D]">
            For your privacy, document sessions are held securely in memory and cleared on refresh.
            Sign in with your Enquiry Reference ID and Registered Mobile Number to access your
            document checklist.
          </p>
          {pageError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#7C1D26]/35 bg-[#7C1D26]/5 px-3.5 py-2.5 text-xs text-[#7C1D26]"
            >
              {pageError}
            </p>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/customer-login')}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#14110F] px-6 py-2.5 text-sm font-semibold text-[#D4AF63] hover:bg-[#2A2521] cursor-pointer"
          >
            Go to Customer Document Login
          </button>
        </div>
      </section>
    );
  }

  const applicant = dashboard?.applicant || session.applicant;
  const summary = dashboard?.summary || {
    totalRequired: 8,
    uploaded: 0,
    pending: 8,
    underReview: 0,
    approved: 0,
    rejected: 0,
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD1] pb-6 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6522]">
            Customer Document Dashboard
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14110F]">
            {applicant.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A433D]">
            <span>
              Reference ID:{' '}
              <strong className="font-mono text-[#14110F]">{applicant.referenceId}</strong>
            </span>
            <span>
              Preferred City:{' '}
              <strong className="text-[#14110F]">
                {applicant.city}, {applicant.state}
              </strong>
            </span>
            <span>
              Preferred Tier: <strong className="text-[#14110F]">{applicant.preferredTier}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void loadDashboard()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-4 py-2 text-xs font-semibold text-[#14110F] hover:border-[#8A6522] cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh Status</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSignOut();
              onNavigate('/customer-login');
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#14110F] px-4 py-2 text-xs font-semibold text-[#D4AF63] hover:bg-[#2A2521] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Total Required</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#14110F] tabular-nums">
            {summary.totalRequired}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Documents Uploaded</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#8A6522] tabular-nums">
            {summary.uploaded}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Documents Pending</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#575049] tabular-nums">
            {summary.pending}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Documents Approved</p>
          <p className="mt-1 font-display text-2xl font-semibold text-emerald-800 tabular-nums">
            {summary.approved}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-[#6E655E]">Action / Rejected</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#7C1D26] tabular-nums">
            {summary.rejected}
          </p>
        </div>
      </div>

      {/* Global Alerts */}
      {pageSuccess && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{pageSuccess}</span>
        </div>
      )}

      {pageError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#7C1D26]/35 bg-[#7C1D26]/5 px-4 py-3 text-xs text-[#7C1D26]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{pageError}</span>
        </div>
      )}

      {/* Checklist Grid */}
      <div className="mt-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#14110F]">
            8 Approved Supporting Document Categories
          </h2>
          <p className="text-xs text-[#6E655E]">
            Accepted formats: PDF, JPG/JPEG, PNG, MP4 · Max 10 MB per file
          </p>
        </div>

        {isLoading && !dashboard ? (
          <div className="rounded-xl border border-[#E6DFD1] bg-white p-10 text-center text-sm text-[#575049]">
            Loading your supporting document checklist...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {(dashboard?.documents || []).map((item, idx) => {
              const hints = DOCUMENT_CATEGORY_HINTS[item.category];
              const isUploadingThis = uploadState?.category === item.category;
              const isRejected =
                item.status === 'REJECTED' || item.status === 'RESUBMISSION REQUIRED';
              const hasVersions = item.versions.length > 0;
              const historyOpen = Boolean(expandedHistory[item.category]);
              const acceptAttr =
                item.category === '360-Degree Showroom Site Video (MP4)'
                  ? '.mp4,video/mp4'
                  : '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

              return (
                <div
                  key={item.category}
                  className={`rounded-xl border bg-white p-5 transition-colors ${
                    isRejected ? 'border-[#7C1D26]/40' : 'border-[#E6DFD1]'
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#8A6522]">
                          0{idx + 1}
                        </span>
                        <h3 className="text-base font-semibold text-[#14110F]">{item.category}</h3>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${
                            DOCUMENT_STATUS_BADGE_CLASSES[item.status]
                          }`}
                        >
                          {DOCUMENT_STATUS_LABELS[item.status]}
                        </span>
                      </div>

                      <p className="text-xs text-[#575049]">
                        {hints.description} ·{' '}
                        <span className="font-medium text-[#14110F]">{hints.acceptedHint}</span>
                      </p>

                      {/* Status Message */}
                      <p
                        className={`text-xs font-medium ${
                          item.status === 'APPROVED'
                            ? 'text-emerald-800'
                            : isRejected
                              ? 'text-[#7C1D26]'
                              : item.status === 'UNDER REVIEW'
                                ? 'text-amber-800'
                                : 'text-[#4A433D]'
                        }`}
                      >
                        {item.statusMessage}
                      </p>

                      {/* Rejection / Resubmission Reason Callout */}
                      {isRejected && item.currentDocument?.rejectionReason && (
                        <div className="rounded-lg border border-[#7C1D26]/30 bg-[#7C1D26]/5 px-3.5 py-2.5 text-xs text-[#7C1D26]">
                          <strong>Reviewer Reason:</strong> {item.currentDocument.rejectionReason}
                        </div>
                      )}

                      {/* Active Uploaded File Metadata */}
                      {item.currentDocument && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#4A433D]">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#14110F]">
                            <FileText className="h-3.5 w-3.5 text-[#8A6522]" aria-hidden="true" />
                            {item.currentDocument.originalFilename}
                          </span>
                          <span>{formatFileSize(item.currentDocument.sizeBytes)}</span>
                          <span className="font-mono text-[11px] text-[#8A6522]">
                            v{item.currentDocument.versionNumber}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#6E655E]">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            Uploaded {new Date(item.currentDocument.createdAt).toLocaleString()}
                          </span>
                          {item.currentDocument.reviewedAt && (
                            <span className="text-[11px] text-[#6E655E]">
                              Last reviewed:{' '}
                              {new Date(item.currentDocument.reviewedAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Live Upload Progress Bar */}
                      {isUploadingThis && uploadState && (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between text-[11px] font-medium text-[#8A6522]">
                            <span>{uploadState.label}</span>
                            <span className="tabular-nums">{uploadState.percent}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE9DD]">
                            <div
                              className="h-full bg-[#8A6522] transition-all duration-300"
                              style={{ width: `${uploadState.percent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {item.currentDocument && (
                        <button
                          type="button"
                          disabled={downloadingDocId === item.currentDocument.id}
                          onClick={() => void handleViewDownload(item.currentDocument!.id)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-3.5 py-2 text-xs font-semibold text-[#14110F] hover:border-[#8A6522] disabled:opacity-55 cursor-pointer"
                        >
                          {downloadingDocId === item.currentDocument.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>View File</span>
                        </button>
                      )}

                      {item.canUploadOrReplace ? (
                        <label
                          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                            uploadState !== null
                              ? 'pointer-events-none opacity-55 bg-[#14110F] text-[#D4AF63]'
                              : isRejected
                                ? 'cursor-pointer bg-[#7C1D26] text-white hover:bg-[#64161D]'
                                : 'cursor-pointer bg-[#14110F] text-[#D4AF63] hover:bg-[#2A2521]'
                          }`}
                        >
                          {isUploadingThis ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {isRejected
                                  ? 'Upload Replacement'
                                  : item.currentDocument
                                    ? 'Replace File'
                                    : 'Upload Document'}
                              </span>
                            </>
                          )}
                          <input
                            type="file"
                            accept={acceptAttr}
                            disabled={uploadState !== null}
                            onChange={(e) => void handleFileSelected(item, e)}
                            className="sr-only"
                          />
                        </label>
                      ) : (
                        <span className="inline-flex min-h-[40px] items-center rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#6E655E]">
                          {item.status === 'APPROVED' ? 'Approved & Locked' : 'Locked During Review'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Per-category Version History Toggle */}
                  {hasVersions && (
                    <div className="mt-3 border-t border-[#F1ECE2] pt-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedHistory((prev) => ({
                            ...prev,
                            [item.category]: !prev[item.category],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6E655E] hover:text-[#14110F] cursor-pointer"
                      >
                        <History className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Document Version History ({item.versions.length} version
                          {item.versions.length > 1 ? 's' : ''})
                        </span>
                        {historyOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {historyOpen && (
                        <ul className="mt-2 space-y-1.5 text-[11px] text-[#4A433D]">
                          {item.versions.map((ver) => (
                            <li
                              key={ver.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] px-3 py-1.5"
                            >
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="font-mono font-semibold text-[#8A6522]">
                                  v{ver.versionNumber}
                                </span>
                                <span className="truncate font-medium text-[#14110F]">
                                  {ver.originalFilename}
                                </span>
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                    DOCUMENT_STATUS_BADGE_CLASSES[ver.status]
                                  }`}
                                >
                                  {ver.status}
                                </span>
                                {ver.rejectionReason && (
                                  <span className="text-[#7C1D26]">
                                    Reason: {ver.rejectionReason}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-[#6E655E]">
                                  {new Date(ver.createdAt).toLocaleDateString()}
                                </span>
                                <button
                                  type="button"
                                  disabled={downloadingDocId === ver.id}
                                  onClick={() => void handleViewDownload(ver.id)}
                                  className="font-semibold text-[#8A6522] underline underline-offset-2 hover:text-[#14110F] cursor-pointer"
                                >
                                  Download
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Activity Timeline */}
      {dashboard && dashboard.reviewHistory.length > 0 && (
        <div className="mt-8 rounded-xl border border-[#E6DFD1] bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#14110F]">
              Document Review Activity Log
            </h2>
            {dashboard.reviewHistory.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllActivity((prev) => !prev)}
                className="text-xs font-semibold text-[#8A6522] hover:text-[#14110F] cursor-pointer"
              >
                {showAllActivity ? 'Show Recent 5' : `View All (${dashboard.reviewHistory.length})`}
              </button>
            )}
          </div>
          <ul className="mt-4 space-y-2 text-xs">
            {(showAllActivity
              ? dashboard.reviewHistory
              : dashboard.reviewHistory.slice(0, 5)
            ).map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-1 rounded-lg border border-[#F1ECE2] bg-[#FAF8F5] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="text-[#2A2521]">
                  <strong className="text-[#14110F]">{entry.document_type}</strong>{' '}
                  <span className="font-mono text-[11px] text-[#8A6522]">
                    (v{entry.version_number})
                  </span>{' '}
                  moved to <strong className="text-[#14110F]">{entry.new_status}</strong>
                  {entry.reason ? ` — Reason: ${entry.reason}` : ''}
                </div>
                <span className="shrink-0 text-[11px] text-[#6E655E]">
                  {new Date(entry.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
