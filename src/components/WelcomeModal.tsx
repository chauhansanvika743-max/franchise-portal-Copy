import React, { useEffect } from 'react';
import { AlertTriangle, ArrowRight, ShieldCheck, X } from 'lucide-react';
import { OFFICIAL_REFERENCE_URL } from '../data/seoPages';
import { trackEvent } from '../utils/analytics';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyNow: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  isOpen,
  onClose,
  onApplyNow,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14110F]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D4AF63]/45 bg-[#FAF8F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Obsidian & Gold Top Header */}
        <div className="border-b border-[#2D2621] bg-[#14110F] px-6 py-5 text-white sm:px-7">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close welcome notice"
            className="absolute right-4 top-4 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#3A312B] text-[#D8CFC0] transition-colors hover:border-[#D4AF63] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="pr-10 text-xs font-semibold tracking-wide text-[#D4AF63]">
            Independent Jewellery Franchise Resource · India
          </p>
          <h2
            id="welcome-modal-title"
            className="mt-1.5 pr-8 font-display text-2xl font-semibold leading-tight text-white sm:text-3xl"
          >
            Jewellery Franchise Capital &amp; Showroom Readiness Guide
          </h2>
        </div>

        {/* Modal Body */}
        <div className="space-y-4 px-6 py-5 text-sm text-[#3A342F] sm:px-7 sm:py-6">
          <p className="leading-relaxed">
            Review verified Tier 1 capital figures, showroom specifications, and eligibility norms
            before preparing a preliminary franchise enquiry.
          </p>

          {/* Capital Summary Card */}
          <div className="rounded-xl border border-[#E6DFD1] bg-white p-4">
            <p className="text-xs font-semibold text-[#8A6522]">
              Supplied Investment Schedule Snapshot
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-medium text-[#6E655E]">
                  Tier 1 Listed Components Sum
                </p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#14110F] tabular-nums">
                  ₹7,35,70,000
                </p>
                <p className="mt-1 text-[11px] text-[#575049]">
                  Document-stated total: <strong className="text-[#8A6522]">₹7.5 Crore</strong>
                </p>
              </div>
              <div className="rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-medium text-[#6E655E]">
                  Tier 2 &amp; Tier 3 Investment
                </p>
                <p className="mt-0.5 font-display text-lg font-semibold text-[#8A6522]">
                  To be confirmed
                </p>
                <p className="mt-1 text-[11px] text-[#575049]">
                  Tier 1 &amp; Tier 2 space norms available inside.
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#D4AF63]/50 bg-[#FAF5EA] p-2.5 text-[11px] leading-relaxed text-[#4A433D]">
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6522]"
                aria-hidden="true"
              />
              <span>
                Note: The 6 listed Tier 1 items sum to ₹7,35,70,000 vs. ₹7.5 Crore stated in the
                document, and printed showroom/workshop space norms require written company
                clarification prior to leasing.
              </span>
            </div>
          </div>

          {/* Non-affiliation & Zero Payment Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[#E6DFD1] bg-white p-3.5 text-xs leading-relaxed text-[#4A433D]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]"
              aria-hidden="true"
            />
            <p>
              <strong className="text-[#14110F]">Independent Information Portal:</strong> No
              registration fees or payments are collected here, and submission does not guarantee
              allotment. Official applications go through{' '}
              <a
                href={OFFICIAL_REFERENCE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#7C1D26] underline underline-offset-2"
              >
                kalyanjewellers.net/franchising.php
              </a>
              .
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => {
                trackEvent('cta_click', { target: 'welcome_dismiss', placement: 'welcome_modal' });
                onClose();
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D8CFC0] bg-white px-5 py-2.5 text-xs font-semibold text-[#14110F] transition-colors hover:border-[#8A6522] cursor-pointer"
            >
              Explore Guide First
            </button>

            <button
              type="button"
              onClick={() => {
                trackEvent('cta_click', { target: 'apply_now', placement: 'welcome_modal' });
                onApplyNow();
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#14110F] px-6 py-2.5 text-sm font-semibold text-[#D4AF63] transition-colors hover:bg-[#2A2521] cursor-pointer"
            >
              <span>APPLY NOW</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
