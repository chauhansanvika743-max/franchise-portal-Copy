import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  CheckCircle2,
  Clock,
  Database,
  Download,
  ExternalLink,
  FileText,
  History,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  DOCUMENT_STATUS_BADGE_CLASSES,
  type DocumentReviewStatus,
} from '../data/documentCategories';
import {
  getEdgeFunctionUrl,
  getSupabaseAnonHeaders,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';

interface AdminEnquiryRow {
  id: string;
  reference_id: string;
  submission_key: string;
  name: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  investment_category: string;
  preferred_tier?: string | null;
  investment_capacity?: string | null;
  available_commercial_property?: string | null;
  available_showroom_area_sqft?: string | null;
  property_location?: string | null;
  workshop_availability?: string | null;
  showroom_details: string;
  acknowledged_terms: boolean;
  status: 'pending_review' | 'verified' | 'archived';
  admin_notes: string | null;
  retention_expires_at: string;
  created_at: string;
  updated_at: string;
}

interface EnquiryDocumentRow {
  id: string;
  enquiry_id: string;
  storage_path: string;
  document_type: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  document_status?: DocumentReviewStatus | null;
  version_number?: number | null;
  is_current?: boolean | null;
  rejection_reason?: string | null;
  admin_notes?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at?: string | null;
}

interface DocumentReviewHistoryRow {
  id: string;
  document_id: string;
  enquiry_id: string;
  document_type: string;
  version_number: number;
  action: string;
  previous_status: string | null;
  new_status: string;
  reason: string | null;
  admin_notes: string | null;
  actor_type: string;
  actor_id: string | null;
  created_at: string;
}

interface AdminEnquiriesViewProps {
  onNavigate: (path: string) => void;
}

const STATUS_BADGE: Record<AdminEnquiryRow['status'], string> = {
  pending_review: 'border-[#D4AF63]/50 bg-[#D4AF63]/15 text-[#8A6522]',
  verified: 'border-emerald-700/30 bg-emerald-50 text-emerald-800',
  archived: 'border-[#C7BDAF] bg-[#F1ECE2] text-[#575049]',
};

function formatSupabaseClientError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    const msg = err.message.trim();
    if (/failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(msg)) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return 'Network error: Your device appears to be offline. Please reconnect and try again.';
      }
      return 'Connection error: Unable to reach Supabase (CORS, network interruption, or browser block). Please verify connectivity and retry.';
    }
    if (msg) return msg;
  }
  return fallback;
}

async function classifyAdminEdgeTransportError(err: unknown): Promise<string> {
  if (err instanceof Error && err.name === 'AbortError') {
    return 'The admin Edge Function request timed out. Please try again.';
  }
  const msg = err instanceof Error ? err.message.trim() : '';
  if (/failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(msg)) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return 'Network error: You appear to be offline. Reconnect to the internet and retry.';
    }
    try {
      const healthRes = await fetch('/api/health', { method: 'GET', cache: 'no-store' });
      if (healthRes.ok) {
        const origin = typeof window !== 'undefined' ? window.location.origin : 'this domain';
        return `CORS or Edge Function error: Your internet connection is active, but admin-export on Supabase (fhhgbpgfjkkenxtbfaxh) rejected or could not complete the cross-origin request from ${origin}.`;
      }
    } catch {
      // Fall through to network error
    }
    return 'Network error: Unable to connect to the Supabase admin service. Check your internet connection and retry.';
  }
  return msg || 'Admin request failed.';
}

export const AdminEnquiriesView: React.FC<AdminEnquiriesViewProps> = ({ onNavigate }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isVerifiedAdmin, setIsVerifiedAdmin] = useState(false);

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [enquiries, setEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [documentsByEnquiry, setDocumentsByEnquiry] = useState<
    Record<string, EnquiryDocumentRow[]>
  >({});
  const [isLoadingRows, setIsLoadingRows] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<AdminEnquiryRow['status']>('pending_review');
  const [isSavingUpdate, setIsSavingUpdate] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [isBusyExport, setIsBusyExport] = useState(false);
  const [realtimeLive, setRealtimeLive] = useState(false);

  const [reviewHistoryByEnquiry, setReviewHistoryByEnquiry] = useState<
    Record<string, DocumentReviewHistoryRow[]>
  >({});
  const [reviewReasonDrafts, setReviewReasonDrafts] = useState<Record<string, string>>({});
  const [activeRejectDocId, setActiveRejectDocId] = useState<{
    id: string;
    targetStatus: 'REJECTED' | 'RESUBMISSION REQUIRED';
  } | null>(null);
  const [reviewingDocId, setReviewingDocId] = useState<string | null>(null);
  const [showAllDocVersions, setShowAllDocVersions] = useState(false);

  const loadEnquiriesAndDocuments = useCallback(async () => {
    if (!supabase || !isVerifiedAdmin) return;
    setIsLoadingRows(true);
    setActionError(null);
    try {
      const [{ data: rows, error: rowsErr }, { data: docs, error: docsErr }, histRes] =
        await Promise.all([
          supabase
            .from('franchise_enquiries')
            .select('*')
            .order('created_at', { ascending: false }),
          supabase
            .from('enquiry_documents')
            .select('*')
            .order('created_at', { ascending: false }),
          supabase
            .from('document_review_history')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(400),
        ]);

      if (rowsErr) throw rowsErr;
      if (docsErr) throw docsErr;

      const typedRows = (rows || []) as AdminEnquiryRow[];
      setEnquiries(typedRows);

      const grouped: Record<string, EnquiryDocumentRow[]> = {};
      for (const doc of (docs || []) as EnquiryDocumentRow[]) {
        if (!grouped[doc.enquiry_id]) grouped[doc.enquiry_id] = [];
        grouped[doc.enquiry_id].push(doc);
      }
      setDocumentsByEnquiry(grouped);

      if (!histRes.error && histRes.data) {
        const groupedHist: Record<string, DocumentReviewHistoryRow[]> = {};
        for (const h of histRes.data as DocumentReviewHistoryRow[]) {
          if (!groupedHist[h.enquiry_id]) groupedHist[h.enquiry_id] = [];
          groupedHist[h.enquiry_id].push(h);
        }
        setReviewHistoryByEnquiry(groupedHist);
      }
    } catch (err: unknown) {
      setActionError(
        formatSupabaseClientError(err, 'Unable to load enquiries from Supabase.')
      );
    } finally {
      setIsLoadingRows(false);
    }
  }, [isVerifiedAdmin]);

  // Auth session bootstrap & listener
  useEffect(() => {
    if (!supabase) {
      setIsCheckingAuth(false);
      return;
    }
    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session ?? null);
        setIsCheckingAuth(false);
      })
      .catch(() => {
        if (!mounted) return;
        setIsCheckingAuth(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession((prev) => {
        const prevUid = prev?.user?.id ?? null;
        const nextUid = nextSession?.user?.id ?? null;
        if (prevUid !== nextUid) {
          setIsVerifiedAdmin(false);
        }
        return nextSession ?? null;
      });
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Verify admin_users allowlist membership whenever session user changes
  useEffect(() => {
    if (!supabase || !session?.user?.id) {
      setIsVerifiedAdmin(false);
      return;
    }
    let active = true;
    supabase
      .from('admin_users')
      .select('user_id, role')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setIsVerifiedAdmin(false);
          setAuthError(
            formatSupabaseClientError(
              error,
              'Unable to verify admin_users authorization right now.'
            )
          );
        } else if (!data || data.role !== 'admin') {
          setIsVerifiedAdmin(false);
          setAuthError('Your Supabase account is not allowlisted in public.admin_users.');
        } else {
          setIsVerifiedAdmin(true);
          setAuthError(null);
        }
      });
    return () => {
      active = false;
    };
  }, [session?.user?.id]);

  // Initial fetch + Supabase Realtime subscription
  useEffect(() => {
    const client = supabase;
    if (!client || !isVerifiedAdmin) return;
    void loadEnquiriesAndDocuments();

    const channel = client
      .channel('admin-franchise-enquiries')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'franchise_enquiries' },
        () => {
          void loadEnquiriesAndDocuments();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'enquiry_documents' },
        () => {
          void loadEnquiriesAndDocuments();
        }
      )
      .subscribe((status) => {
        setRealtimeLive(status === 'SUBSCRIBED');
      });

    return () => {
      setRealtimeLive(false);
      void client.removeChannel(channel);
    };
  }, [isVerifiedAdmin, loadEnquiriesAndDocuments]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((e) => e.id === selectedId) || null,
    [enquiries, selectedId]
  );

  useEffect(() => {
    if (selectedEnquiry) {
      setStatusDraft(selectedEnquiry.status);
      setNoteDraft(selectedEnquiry.admin_notes || '');
      setConfirmDeleteId(null);
    }
  }, [selectedEnquiry]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.reference_id.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.mobile.includes(q) ||
        row.city.toLowerCase().includes(q) ||
        row.state.toLowerCase().includes(q)
      );
    });
  }, [enquiries, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: enquiries.length,
      pending: enquiries.filter((e) => e.status === 'pending_review').length,
      verified: enquiries.filter((e) => e.status === 'verified').length,
      archived: enquiries.filter((e) => e.status === 'archived').length,
    };
  }, [enquiries]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || isSigningIn) return;
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      });
      if (error) throw error;
      setPasswordInput('');
    } catch (err: unknown) {
      setAuthError(formatSupabaseClientError(err, 'Unable to sign in.'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setEnquiries([]);
    setSelectedId(null);
  };

  const handleSaveEnquiryReview = async () => {
    if (!supabase || !selectedEnquiry || isSavingUpdate) return;
    setIsSavingUpdate(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      const { error } = await supabase
        .from('franchise_enquiries')
        .update({
          status: statusDraft,
          admin_notes: noteDraft.trim() || null,
        })
        .eq('id', selectedEnquiry.id);

      if (error) throw error;
      setActionSuccess(`Updated ${selectedEnquiry.reference_id}.`);
      await loadEnquiriesAndDocuments();
    } catch (err: unknown) {
      setActionError(formatSupabaseClientError(err, 'Failed to update enquiry.'));
    } finally {
      setIsSavingUpdate(false);
    }
  };

  const handleOpenDocument = async (doc: EnquiryDocumentRow) => {
    if (!supabase) return;
    setActionError(null);
    try {
      const { data, error } = await supabase.storage
        .from('franchise-documents')
        .createSignedUrl(doc.storage_path, 120);
      if (error || !data?.signedUrl) {
        throw error || new Error('Could not generate signed download link.');
      }
      const link = document.createElement('a');
      link.href = data.signedUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    } catch (err: unknown) {
      setActionError(
        formatSupabaseClientError(err, 'Unable to generate temporary document link.')
      );
    }
  };

  const handleReviewDocument = async (
    doc: EnquiryDocumentRow,
    targetStatus: 'UNDER REVIEW' | 'APPROVED' | 'REJECTED' | 'RESUBMISSION REQUIRED',
    reasonText?: string
  ) => {
    if (!session?.access_token || reviewingDocId) return;
    const trimmedReason = (reasonText ?? '').trim();
    if (
      (targetStatus === 'REJECTED' || targetStatus === 'RESUBMISSION REQUIRED') &&
      trimmedReason.length < 3
    ) {
      setActionError('Please enter a rejection or resubmission reason (at least 3 characters).');
      return;
    }

    setReviewingDocId(doc.id);
    setActionError(null);
    setActionSuccess(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(getEdgeFunctionUrl('admin-review-document'), {
        method: 'POST',
        headers: {
          ...getSupabaseAnonHeaders(),
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: 'review',
          documentId: doc.id,
          documentStatus: targetStatus,
          rejectionReason: trimmedReason || undefined,
        }),
        signal: controller.signal,
      });

      const body = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!res.ok) {
        setActionError(
          body.error ||
            body.message ||
            `Document review update failed (HTTP ${res.status}).`
        );
        return;
      }

      setActiveRejectDocId(null);
      setActionSuccess(
        `Updated "${doc.document_type}" (v${doc.version_number ?? 1}) to ${targetStatus}.`
      );
      await loadEnquiriesAndDocuments();
    } catch (err: unknown) {
      setActionError(await classifyAdminEdgeTransportError(err));
    } finally {
      window.clearTimeout(timeoutId);
      setReviewingDocId(null);
    }
  };

  const callAdminEdgeAction = async (
    payload: Record<string, unknown>,
    downloadFilename?: string
  ) => {
    if (!session?.access_token) return null;
    setIsBusyExport(true);
    setActionError(null);
    setActionSuccess(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(getEdgeFunctionUrl('admin-export'), {
        method: 'POST',
        headers: {
          ...getSupabaseAnonHeaders(),
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as {
          error?: string;
          message?: string;
          code?: string;
        };
        if (res.status === 404 || errBody.code === 'NOT_FOUND') {
          setActionError(
            'The Supabase admin-export Edge Function is not deployed on project fhhgbpgfjkkenxtbfaxh yet (HTTP 404).'
          );
          return null;
        }
        if (res.status === 401) {
          setActionError(
            errBody.error || 'Your admin session expired or credentials were rejected (HTTP 401). Please sign in again.'
          );
          return null;
        }
        if (res.status === 403) {
          setActionError(
            errBody.error || 'Access or CORS origin denied by admin-export (HTTP 403).'
          );
          return null;
        }
        setActionError(
          errBody.error || errBody.message || `Admin operation failed (HTTP ${res.status}).`
        );
        return null;
      }

      if (downloadFilename) {
        const text = await res.text();
        const blob = new Blob([text], {
          type: downloadFilename.endsWith('.csv') ? 'text/csv;charset=utf-8' : 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = downloadFilename;
        a.click();
        URL.revokeObjectURL(url);
        setActionSuccess(`Downloaded ${downloadFilename}.`);
        return null;
      }

      return await res.json();
    } catch (err: unknown) {
      setActionError(await classifyAdminEdgeTransportError(err));
      return null;
    } finally {
      window.clearTimeout(timeoutId);
      setIsBusyExport(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    const result = (await callAdminEdgeAction({
      action: 'delete_enquiry',
      enquiryId: id,
    })) as { deleted?: boolean } | null;
    if (result?.deleted) {
      setConfirmDeleteId(null);
      setSelectedId(null);
      setActionSuccess('Enquiry and attached private storage documents removed.');
      await loadEnquiriesAndDocuments();
    }
  };

  const handlePurgeExpired = async () => {
    const result = (await callAdminEdgeAction({
      action: 'purge_expired',
    })) as { purgedCount?: number } | null;
    if (result) {
      setConfirmPurge(false);
      setActionSuccess(`Purged ${result.purgedCount ?? 0} expired enquiry record(s).`);
      await loadEnquiriesAndDocuments();
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="rounded-2xl border border-[#E6DFD1] bg-white p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#14110F] text-[#D4AF63]">
              <Database className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6522]">
                Supabase Configuration Required
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold text-[#14110F]">
                Connect Your Supabase Project
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4A433D]">
                The PostgreSQL schema, RLS policies, private Storage bucket, Realtime triggers, and
                Edge Functions are ready in <code className="font-mono text-xs">/supabase</code>.
                Link your Supabase project environment variables to activate admin authentication and
                live enquiry management.
              </p>
            </div>
          </div>

          <ol className="mt-6 space-y-2 rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] p-5 text-xs text-[#2A2521] list-decimal pl-9">
            <li>
              Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your deployment
              environment.
            </li>
            <li>
              Run <code className="font-mono">supabase db push</code> to apply{' '}
              <code className="font-mono">202612100001_initial_schema.sql</code> and{' '}
              <code className="font-mono">202612120001_add_applicant_property_fields.sql</code>.
            </li>
            <li>
              Set <code className="font-mono">GEMINI_API_KEY</code> and deploy Edge Functions via{' '}
              <code className="font-mono">supabase functions deploy</code>.
            </li>
            <li>
              Create an admin user in Supabase Auth and insert its UID into{' '}
              <code className="font-mono">public.admin_users</code>.
            </li>
          </ol>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-6 inline-flex min-h-[42px] items-center rounded-lg bg-[#14110F] px-5 py-2 text-xs font-semibold text-[#D4AF63] hover:bg-[#2A2521] cursor-pointer"
          >
            Return to Portal Home
          </button>
        </div>
      </section>
    );
  }

  if (isCheckingAuth) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-20 text-center text-sm text-[#575049]">
        Verifying Supabase Admin session...
      </section>
    );
  }

  if (!session || !isVerifiedAdmin) {
    return (
      <section className="mx-auto max-w-lg px-6 py-16">
        <div className="rounded-2xl border border-[#E6DFD1] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#14110F] text-[#D4AF63]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#8A6522]">Supabase Auth · RLS Protected</p>
              <h1 className="font-display text-2xl font-semibold text-[#14110F]">
                Admin Enquiry Desk
              </h1>
            </div>
          </div>

          {session && !isVerifiedAdmin ? (
            <div className="mt-6 space-y-4">
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-[#7C1D26]/35 bg-[#7C1D26]/5 p-4 text-xs text-[#7C1D26]"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Admin Allowlist Verification Required</p>
                  <p className="mt-1">
                    Signed in as {session.user.email}, which is not registered in{' '}
                    <code className="font-mono">public.admin_users</code>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#14110F] cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSignIn(e)} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-[#14110F]">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#14110F]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#7C1D26]/35 bg-[#7C1D26]/5 px-3.5 py-2.5 text-xs text-[#7C1D26]"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSigningIn}
                className="min-h-[44px] w-full rounded-lg bg-[#14110F] px-5 py-2.5 text-sm font-semibold text-[#D4AF63] hover:bg-[#2A2521] disabled:opacity-55 cursor-pointer"
              >
                {isSigningIn ? 'Signing In...' : 'Sign In with Supabase Auth'}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD1] pb-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A6522]">
              Supabase PostgreSQL · Admin Desk
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                realtimeLive
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-700/25'
                  : 'bg-[#F1ECE2] text-[#575049]'
              }`}
            >
              {realtimeLive ? 'Realtime Connected' : 'Syncing'}
            </span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14110F]">
            Franchise Enquiries &amp; Document Review
          </h1>
          <p className="mt-1 text-xs text-[#575049]">
            Signed in as {session.user.email} · 24-month retention policy enforced
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isLoadingRows}
            onClick={() => void loadEnquiriesAndDocuments()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#14110F] hover:border-[#8A6522] cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoadingRows ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            disabled={isBusyExport}
            onClick={() =>
              void callAdminEdgeAction(
                { action: 'export', format: 'csv' },
                `franchise-enquiries-${new Date().toISOString().slice(0, 10)}.csv`
              )
            }
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#14110F] hover:border-[#8A6522] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            disabled={isBusyExport}
            onClick={() =>
              void callAdminEdgeAction(
                { action: 'export', format: 'json' },
                `franchise-enquiries-${new Date().toISOString().slice(0, 10)}.json`
              )
            }
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#14110F] hover:border-[#8A6522] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#14110F] px-3.5 py-1.5 text-xs font-semibold text-[#D4AF63] hover:bg-[#2A2521] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Total Enquiries</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#14110F] tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Pending Review</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#8A6522] tabular-nums">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Verified</p>
          <p className="mt-1 font-display text-2xl font-semibold text-emerald-800 tabular-nums">
            {counts.verified}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
          <p className="text-xs text-[#6E655E]">Archived</p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#575049] tabular-nums">
            {counts.archived}
          </p>
        </div>
      </div>

      {/* Retention Purge + Feedback */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {actionSuccess && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/25 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {actionSuccess}
            </span>
          )}
          {actionError && (
            <span
              role="alert"
              className="rounded-lg border border-[#7C1D26]/35 bg-[#7C1D26]/5 px-3 py-1.5 text-xs text-[#7C1D26]"
            >
              {actionError}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {confirmPurge ? (
            <>
              <span className="text-xs text-[#7C1D26]">Purge all records past retention?</span>
              <button
                type="button"
                disabled={isBusyExport}
                onClick={() => void handlePurgeExpired()}
                className="rounded-md bg-[#7C1D26] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Purge
              </button>
              <button
                type="button"
                onClick={() => setConfirmPurge(false)}
                className="rounded-md border border-[#D8CFC0] bg-white px-3 py-1 text-xs text-[#4A433D] cursor-pointer"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmPurge(true)}
              className="text-xs font-medium text-[#6E655E] underline underline-offset-4 hover:text-[#7C1D26] cursor-pointer"
            >
              Purge Expired Retention Records
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8076]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Reference ID, applicant name, mobile, email, city, or state..."
            className="min-h-[42px] w-full rounded-lg border border-[#D8CFC0] bg-white pl-9 pr-4 py-2 text-sm text-[#14110F] focus:border-[#8A6522] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by enquiry status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] rounded-lg border border-[#D8CFC0] bg-white px-3.5 py-2 text-sm text-[#14110F] focus:border-[#8A6522] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending_review">Pending Review</option>
          <option value="verified">Verified</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Main Grid: Table + Detail Inspector */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#E6DFD1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6DFD1] bg-[#FAF8F5] text-[#575049]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference / Applicant</th>
                  <th className="px-4 py-3 font-semibold">Location &amp; Tier</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD1]">
                {filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-10 text-center text-sm text-[#6E655E]">
                      {isLoadingRows
                        ? 'Loading enquiries...'
                        : 'No enquiry records match the current filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredEnquiries.map((row) => {
                    const isSelected = row.id === selectedId;
                    const docCount = (documentsByEnquiry[row.id] || []).length;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedId(row.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#FAF5EA]' : 'hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-mono font-semibold text-[#8A6522]">
                            {row.reference_id}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#14110F]">{row.name}</p>
                          <p className="text-[#575049]">
                            {row.mobile} · {row.email}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-medium text-[#14110F]">
                            {row.city}, {row.state}
                          </p>
                          <p className="mt-0.5 text-[#575049]">{row.investment_category}</p>
                          {docCount > 0 && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#8A6522]">
                              <FileText className="h-3 w-3" aria-hidden="true" />
                              {docCount} file{docCount > 1 ? 's' : ''}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                              STATUS_BADGE[row.status]
                            }`}
                          >
                            {row.status.replace('_', ' ')}
                          </span>
                          <p className="mt-1.5 text-[11px] text-[#6E655E]">
                            {new Date(row.created_at).toLocaleDateString()}
                          </p>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail Inspector */}
        <div className="lg:col-span-5">
          {selectedEnquiry ? (
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-6 space-y-5">
              <div className="border-b border-[#E6DFD1] pb-4">
                <p className="font-mono text-xs font-semibold text-[#8A6522]">
                  {selectedEnquiry.reference_id}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#14110F]">
                  {selectedEnquiry.name}
                </h2>
                <p className="mt-1 text-xs text-[#575049]">
                  {selectedEnquiry.mobile} · {selectedEnquiry.email}
                </p>
              </div>

              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="text-[#6E655E]">Preferred Market</dt>
                  <dd className="font-medium text-[#14110F]">
                    {selectedEnquiry.city}, {selectedEnquiry.state}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6E655E]">Preferred Tier &amp; Category</dt>
                  <dd className="font-medium text-[#14110F]">
                    {selectedEnquiry.preferred_tier || selectedEnquiry.investment_category}
                  </dd>
                </div>
                {selectedEnquiry.investment_capacity && (
                  <div>
                    <dt className="text-[#6E655E]">Investment Capacity</dt>
                    <dd className="font-medium text-[#14110F]">
                      {selectedEnquiry.investment_capacity}
                    </dd>
                  </div>
                )}
                {selectedEnquiry.available_commercial_property && (
                  <div>
                    <dt className="text-[#6E655E]">Commercial Property &amp; Area</dt>
                    <dd className="font-medium text-[#14110F]">
                      {selectedEnquiry.available_commercial_property} ·{' '}
                      {selectedEnquiry.available_showroom_area_sqft || 'Area unspecified'}
                    </dd>
                  </div>
                )}
                {selectedEnquiry.property_location && (
                  <div>
                    <dt className="text-[#6E655E]">Property Location &amp; Workshop</dt>
                    <dd className="font-medium text-[#14110F]">
                      {selectedEnquiry.property_location}
                      {selectedEnquiry.workshop_availability
                        ? ` · Workshop: ${selectedEnquiry.workshop_availability}`
                        : ''}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-[#6E655E]">Proposed Showroom Particulars</dt>
                  <dd className="mt-1 rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3 text-[#2A2521] leading-relaxed">
                    {selectedEnquiry.showroom_details}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6E655E]">Retention Expiry</dt>
                  <dd className="font-mono text-[#4A433D]">
                    {new Date(selectedEnquiry.retention_expires_at).toLocaleDateString()}
                  </dd>
                </div>
              </dl>

              {/* Attached Private Storage Files & Document Review Controls */}
              <div className="border-t border-[#E6DFD1] pt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[#14110F]">
                    Supporting Documents &amp; Verification
                  </h3>
                  {(documentsByEnquiry[selectedEnquiry.id] || []).some(
                    (d) => d.is_current === false
                  ) && (
                    <button
                      type="button"
                      onClick={() => setShowAllDocVersions((prev) => !prev)}
                      className="text-[11px] font-medium text-[#8A6522] underline underline-offset-2 cursor-pointer"
                    >
                      {showAllDocVersions ? 'Current Versions Only' : 'Show Previous Versions'}
                    </button>
                  )}
                </div>

                {(documentsByEnquiry[selectedEnquiry.id] || []).length === 0 ? (
                  <p className="text-xs text-[#6E655E]">
                    No files uploaded for this enquiry yet.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {(documentsByEnquiry[selectedEnquiry.id] || [])
                      .filter((doc) => showAllDocVersions || doc.is_current !== false)
                      .map((doc) => {
                        const docStatus = (doc.document_status || 'UPLOADED') as DocumentReviewStatus;
                        const isBusyDoc = reviewingDocId === doc.id;
                        const isRejectPromptOpen = activeRejectDocId?.id === doc.id;
                        const draftReason = reviewReasonDrafts[doc.id] ?? doc.rejection_reason ?? '';

                        return (
                          <li
                            key={doc.id}
                            className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3 text-xs space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="font-semibold text-[#14110F]">
                                    {doc.document_type}
                                  </p>
                                  <span className="font-mono text-[10px] text-[#8A6522]">
                                    v{doc.version_number ?? 1}
                                  </span>
                                  {doc.is_current === false && (
                                    <span className="rounded bg-[#E6DFD1] px-1.5 py-0.5 text-[10px] text-[#575049]">
                                      Replaced
                                    </span>
                                  )}
                                  <span
                                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                      DOCUMENT_STATUS_BADGE_CLASSES[docStatus] ||
                                      DOCUMENT_STATUS_BADGE_CLASSES.UPLOADED
                                    }`}
                                  >
                                    {docStatus}
                                  </span>
                                </div>
                                <p className="truncate text-[11px] text-[#575049]">
                                  {doc.original_filename} ({Math.max(1, Math.round(doc.size_bytes / 1024))}{' '}
                                  KB)
                                </p>
                                <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-[#6E655E]">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3 w-3" aria-hidden="true" />
                                    Uploaded {new Date(doc.created_at).toLocaleString()}
                                  </span>
                                  {doc.reviewed_at && (
                                    <span>
                                      Reviewed {new Date(doc.reviewed_at).toLocaleString()}
                                    </span>
                                  )}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => void handleOpenDocument(doc)}
                                className="inline-flex shrink-0 items-center gap-1 rounded border border-[#D8CFC0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#14110F] hover:border-[#8A6522] cursor-pointer"
                              >
                                <span>View / Download</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>

                            {doc.rejection_reason && (
                              <div className="rounded border border-[#7C1D26]/30 bg-[#7C1D26]/5 px-2.5 py-1.5 text-[11px] text-[#7C1D26]">
                                <strong>Rejection Reason:</strong> {doc.rejection_reason}
                              </div>
                            )}

                            {/* Review Action Buttons (only for current active versions) */}
                            {doc.is_current !== false && (
                              <div className="space-y-2 border-t border-[#E6DFD1] pt-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isBusyDoc || docStatus === 'APPROVED'}
                                    onClick={() => void handleReviewDocument(doc, 'APPROVED')}
                                    className="rounded border border-emerald-700/35 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 cursor-pointer"
                                  >
                                    {isBusyDoc ? (
                                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                    ) : (
                                      'Approve'
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isBusyDoc || docStatus === 'UNDER REVIEW'}
                                    onClick={() => void handleReviewDocument(doc, 'UNDER REVIEW')}
                                    className="rounded border border-amber-700/35 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-45 cursor-pointer"
                                  >
                                    Under Review
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isBusyDoc}
                                    onClick={() =>
                                      setActiveRejectDocId({
                                        id: doc.id,
                                        targetStatus: 'REJECTED',
                                      })
                                    }
                                    className="rounded border border-[#7C1D26]/35 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#7C1D26] hover:bg-[#7C1D26]/5 disabled:opacity-45 cursor-pointer"
                                  >
                                    Reject
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isBusyDoc}
                                    onClick={() =>
                                      setActiveRejectDocId({
                                        id: doc.id,
                                        targetStatus: 'RESUBMISSION REQUIRED',
                                      })
                                    }
                                    className="rounded border border-[#8A6522]/40 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#8A6522] hover:bg-[#FAF5EA] disabled:opacity-45 cursor-pointer"
                                  >
                                    Request Replacement
                                  </button>
                                </div>

                                {isRejectPromptOpen && activeRejectDocId && (
                                  <div className="space-y-2 rounded-lg border border-[#7C1D26]/30 bg-white p-2.5">
                                    <label
                                      htmlFor={`reject-reason-${doc.id}`}
                                      className="block text-[11px] font-semibold text-[#7C1D26]"
                                    >
                                      {activeRejectDocId.targetStatus === 'REJECTED'
                                        ? 'Mandatory Rejection Reason (visible to applicant)'
                                        : 'Mandatory Resubmission Reason (visible to applicant)'}
                                    </label>
                                    <textarea
                                      id={`reject-reason-${doc.id}`}
                                      rows={2}
                                      value={draftReason}
                                      onChange={(e) =>
                                        setReviewReasonDrafts((prev) => ({
                                          ...prev,
                                          [doc.id]: e.target.value,
                                        }))
                                      }
                                      placeholder="Explain why this document needs correction or replacement..."
                                      className="w-full rounded border border-[#D8CFC0] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] text-[#14110F] focus:border-[#7C1D26] focus:outline-none"
                                    />
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        disabled={isBusyDoc}
                                        onClick={() =>
                                          void handleReviewDocument(
                                            doc,
                                            activeRejectDocId.targetStatus,
                                            draftReason
                                          )
                                        }
                                        className="rounded bg-[#7C1D26] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#64161D] disabled:opacity-55 cursor-pointer"
                                      >
                                        {activeRejectDocId.targetStatus === 'REJECTED'
                                          ? 'Confirm Reject'
                                          : 'Confirm Request Replacement'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setActiveRejectDocId(null)}
                                        className="rounded border border-[#D8CFC0] px-2.5 py-1 text-[11px] text-[#575049] cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                  </ul>
                )}

                {/* Document Audit History for Selected Enquiry */}
                {(reviewHistoryByEnquiry[selectedEnquiry.id] || []).length > 0 && (
                  <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#14110F]">
                      <History className="h-3.5 w-3.5 text-[#8A6522]" aria-hidden="true" />
                      <span>
                        Document Review History (
                        {(reviewHistoryByEnquiry[selectedEnquiry.id] || []).length})
                      </span>
                    </p>
                    <ul className="mt-2 max-h-40 space-y-1.5 overflow-y-auto text-[11px] text-[#4A433D]">
                      {(reviewHistoryByEnquiry[selectedEnquiry.id] || []).map((hist) => (
                        <li
                          key={hist.id}
                          className="border-b border-[#E6DFD1]/70 pb-1 last:border-b-0"
                        >
                          <span className="font-medium text-[#14110F]">
                            {hist.document_type} (v{hist.version_number})
                          </span>{' '}
                          → <strong>{hist.new_status}</strong>
                          {hist.reason ? ` · "${hist.reason}"` : ''}
                          <span className="block text-[10px] text-[#6E655E]">
                            {hist.actor_type === 'admin' ? `Admin (${hist.actor_id || 'desk'})` : 'Applicant'}{' '}
                            · {new Date(hist.created_at).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Status & Notes Update */}
              <div className="border-t border-[#E6DFD1] pt-4 space-y-3">
                <div>
                  <label
                    htmlFor="admin-status-select"
                    className="block text-xs font-semibold text-[#14110F]"
                  >
                    Review Status
                  </label>
                  <select
                    id="admin-status-select"
                    value={statusDraft}
                    onChange={(e) =>
                      setStatusDraft(e.target.value as AdminEnquiryRow['status'])
                    }
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3 py-1.5 text-xs text-[#14110F]"
                  >
                    <option value="pending_review">Pending Review</option>
                    <option value="verified">Verified</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-notes-input"
                    className="block text-xs font-semibold text-[#14110F]"
                  >
                    Internal Review Notes
                  </label>
                  <textarea
                    id="admin-notes-input"
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add internal readiness review remarks..."
                    className="mt-1 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3 py-2 text-xs text-[#14110F]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isSavingUpdate}
                    onClick={() => void handleSaveEnquiryReview()}
                    className="min-h-[40px] rounded-lg bg-[#14110F] px-4 py-2 text-xs font-semibold text-[#D4AF63] hover:bg-[#2A2521] disabled:opacity-55 cursor-pointer"
                  >
                    {isSavingUpdate ? 'Saving...' : 'Save Review Update'}
                  </button>

                  {confirmDeleteId === selectedEnquiry.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusyExport}
                        onClick={() => void handleDeleteEnquiry(selectedEnquiry.id)}
                        className="rounded-lg bg-[#7C1D26] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Confirm Erase
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-[#D8CFC0] px-2.5 py-1.5 text-xs text-[#4A433D] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedEnquiry.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#7C1D26]/30 px-3 py-1.5 text-xs font-medium text-[#7C1D26] hover:bg-[#7C1D26]/5 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Erase Record</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#D8CFC0] bg-[#FAF8F5] p-8 text-center text-xs text-[#6E655E]">
              Select an enquiry record on the left to review details, inspect uploaded documents, or
              update status.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
