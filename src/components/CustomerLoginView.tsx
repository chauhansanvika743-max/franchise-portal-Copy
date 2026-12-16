import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  FileCheck2,
  FolderLock,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  getEdgeFunctionUrl,
  getSupabaseAnonHeaders,
  isSupabaseConfigured,
} from '../lib/supabase';
import {
  classifyCustomerHttpError,
  classifyCustomerTransportError,
  customerEdgeFetch,
  type CustomerSessionState,
} from '../lib/customerSession';

interface CustomerLoginViewProps {
  onNavigate: (path: string) => void;
  onLoginSuccess: (session: CustomerSessionState) => void;
  initialReferenceId?: string;
}

export const CustomerLoginView: React.FC<CustomerLoginViewProps> = ({
  onNavigate,
  onLoginSuccess,
  initialReferenceId = '',
}) => {
  const [referenceId, setReferenceId] = useState(initialReferenceId);
  const [mobile, setMobile] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialReferenceId) {
      setReferenceId(initialReferenceId);
      return;
    }
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const refFromQuery = params.get('ref')?.trim().toUpperCase();
      if (refFromQuery) {
        setReferenceId(refFromQuery);
      }
    }
  }, [initialReferenceId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanRef = referenceId.trim().toUpperCase();
    const digitsOnly = mobile.replace(/\D/g, '');
    const normalizedMobile =
      digitsOnly.length === 12 && digitsOnly.startsWith('91')
        ? digitsOnly.slice(2)
        : digitsOnly.length === 11 && digitsOnly.startsWith('0')
          ? digitsOnly.slice(1)
          : digitsOnly;

    if (!cleanRef || !normalizedMobile) {
      setErrorMessage('Please enter both your Enquiry Reference ID and Registered Mobile Number.');
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Supabase configuration is missing in this environment. Customer document login requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const { ok, status, data } = await customerEdgeFetch(getEdgeFunctionUrl('customer-login'), {
        method: 'POST',
        headers: getSupabaseAnonHeaders(),
        body: JSON.stringify({
          referenceId: cleanRef,
          mobile: normalizedMobile,
        }),
      });

      if (!ok || typeof data.sessionToken !== 'string' || !data.applicant) {
        setErrorMessage(
          classifyCustomerHttpError(
            status,
            data,
            'Invalid Reference ID or registered mobile number. Please check your details and try again.'
          )
        );
        return;
      }

      const applicant = data.applicant as CustomerSessionState['applicant'];
      onLoginSuccess({
        sessionToken: data.sessionToken,
        expiresAt:
          typeof data.expiresAt === 'string'
            ? data.expiresAt
            : new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        applicant,
      });
      onNavigate('/customer-dashboard');
    } catch (err: unknown) {
      setErrorMessage(await classifyCustomerTransportError(err, 'customer-login'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-6 py-14 sm:py-16">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Guidance Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6522]">
              Customer Document Portal
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F]">
              Track &amp; Upload Supporting Documents
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4A433D]">
              Sign in using your preliminary Enquiry Reference ID and the 10-digit mobile number you
              registered when submitting your application.
            </p>
          </div>

          <div className="rounded-xl border border-[#E6DFD1] bg-white p-5 space-y-3 text-xs leading-relaxed text-[#4A433D]">
            <div className="flex items-start gap-2.5">
              <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]" aria-hidden="true" />
              <p>
                <strong className="text-[#14110F]">Upload Anytime After Submission:</strong> Return
                to submit any pending documents from the 8 approved KYC, financial, and commercial
                property categories, or replace documents marked for resubmission.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]" aria-hidden="true" />
              <p>
                <strong className="text-[#14110F]">Private Storage &amp; Session Security:</strong>{' '}
                Your uploaded files are kept in private Supabase Storage (max 10 MB per file; PDF,
                JPG/JPEG, PNG, MP4) and viewed only via short-lived signed links.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E6DFD1] bg-[#FAF5EA] p-4 text-xs leading-relaxed text-[#4A433D]">
            Don&apos;t have a Reference ID yet?{' '}
            <button
              type="button"
              onClick={() => onNavigate('/contact-enquiry')}
              className="font-semibold text-[#8A6522] underline underline-offset-4 hover:text-[#14110F] cursor-pointer"
            >
              Submit a Preliminary Franchise Enquiry
            </button>{' '}
            first to receive your Reference ID.
          </div>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#E6DFD1] bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 border-b border-[#E6DFD1] pb-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#14110F] text-[#D4AF63]">
                <FolderLock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#14110F]">
                  Applicant Portal Sign In
                </h2>
                <p className="text-xs text-[#575049]">
                  No password or OTP required · Verified against your submitted enquiry record
                </p>
              </div>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="customer-reference-id"
                  className="block text-xs font-semibold text-[#14110F]"
                >
                  Enquiry Reference ID <span className="text-[#7C1D26]">*</span>
                </label>
                <input
                  id="customer-reference-id"
                  name="referenceId"
                  type="text"
                  required
                  autoComplete="off"
                  placeholder="e.g., KJ-2026-AB12CD"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value.toUpperCase())}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 font-mono text-sm text-[#14110F] placeholder:font-sans placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#6E655E]">
                  Enter the KJ-YYYY-XXXXXX Reference ID shown on your enquiry confirmation receipt.
                </p>
              </div>

              <div>
                <label
                  htmlFor="customer-mobile"
                  className="block text-xs font-semibold text-[#14110F]"
                >
                  Registered Mobile Number <span className="text-[#7C1D26]">*</span>
                </label>
                <input
                  id="customer-mobile"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  required
                  autoComplete="tel-national"
                  placeholder="10-digit Indian mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC0] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:border-[#8A6522] focus:bg-white focus:outline-none"
                />
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#7C1D26]/35 bg-[#7C1D26]/5 px-3.5 py-2.5 text-xs leading-relaxed text-[#7C1D26]"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#14110F] px-5 py-2.5 text-sm font-semibold text-[#D4AF63] transition-colors hover:bg-[#2A2521] disabled:opacity-55 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Verifying Enquiry Record...</span>
                  </>
                ) : (
                  <>
                    <span>Open Document Dashboard</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
