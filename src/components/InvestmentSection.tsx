import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Info, ShieldCheck } from 'lucide-react';
import {
  INVESTMENT_DATA,
  SPACE_INCONSISTENCY_ADVISORY,
  SPACE_REQUIREMENTS,
} from '../data/franchiseKnowledge';
import { trackEvent } from '../utils/analytics';

export type TierKey = 'Tier 1' | 'Tier 2' | 'Tier 3';

interface InvestmentSectionProps {
  selectedTier?: TierKey;
  onSelectTier?: (tier: TierKey) => void;
  onApplyNow?: (tier: TierKey) => void;
}

export const InvestmentSection: React.FC<InvestmentSectionProps> = ({
  selectedTier: controlledTier,
  onSelectTier,
  onApplyNow,
}) => {
  const [internalTier, setInternalTier] = useState<TierKey>('Tier 1');
  const selectedTier = controlledTier ?? internalTier;
  const setSelectedTier = (tier: TierKey) => {
    if (onSelectTier) {
      onSelectTier(tier);
    } else {
      setInternalTier(tier);
    }
  };

  const current = INVESTMENT_DATA[selectedTier];

  const handleApplyClick = () => {
    trackEvent('cta_click', { target: 'apply_now', placement: 'investment_section', tier: selectedTier });
    if (onApplyNow) {
      onApplyNow(selectedTier);
      return;
    }
    const el = document.getElementById('enquiry-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="investment" className="border-b border-[#E6DFD1] bg-white">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold text-[#8A6522]">
              Initial Capital &amp; Space Specifications
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F] sm:text-4xl text-balance">
              Approximate Investment &amp; Showroom Footprint
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Investment Tier Selection"
            className="inline-flex items-center gap-1 self-start rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-1"
          >
            {(['Tier 1', 'Tier 2', 'Tier 3'] as TierKey[]).map((tier) => (
              <button
                key={tier}
                role="tab"
                type="button"
                aria-selected={selectedTier === tier}
                onClick={() => setSelectedTier(tier)}
                className={`min-h-[44px] rounded-md px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedTier === tier
                    ? 'bg-[#14110F] text-[#D4AF63]'
                    : 'text-[#4A433D] hover:text-[#14110F]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Investment Schedule Panel */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] p-6 sm:p-8">
              <div className="flex flex-col gap-4 border-b border-[#E6DFD1] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                    {current.tier} Investment Schedule
                  </h3>
                  <p className="mt-1 text-sm text-[#575049]">{current.subtitle}</p>
                </div>

                {current.available ? (
                  <div className="grid grid-cols-2 gap-3 sm:text-right shrink-0">
                    <div className="rounded-lg border border-[#E6DFD1] bg-white px-3.5 py-2.5">
                      <span className="block text-[11px] font-medium text-[#6E655E]">
                        Listed Components Sum
                      </span>
                      <p className="mt-0.5 font-mono text-base font-semibold text-[#14110F] tabular-nums sm:text-lg">
                        {current.calculatedComponentTotal}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#D4AF63]/60 bg-white px-3.5 py-2.5">
                      <span className="block text-[11px] font-medium text-[#8A6522]">
                        Document Stated Total
                      </span>
                      <p className="mt-0.5 font-display text-2xl font-semibold text-[#8A6522] tabular-nums leading-none pt-0.5">
                        {current.totalApproximate}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-[#D4AF63]/50 bg-white px-4 py-2.5 text-left sm:text-right shrink-0">
                    <span className="block text-[11px] font-medium text-[#6E655E]">
                      Capital Schedule Status
                    </span>
                    <p className="mt-0.5 font-display text-2xl font-semibold text-[#8A6522]">
                      {current.totalApproximate}
                    </p>
                  </div>
                )}
              </div>

              {current.discrepancyNotice && (
                <div
                  role="note"
                  className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#D4AF63] bg-[#FAF5EA] p-3.5 text-xs leading-relaxed text-[#3A342F]"
                >
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#14110F]">
                      Transparent Total Discrepancy Notice (₹7,35,70,000 vs. ₹7.5 Crore)
                    </p>
                    <p className="mt-1">{current.discrepancyNotice}</p>
                  </div>
                </div>
              )}

              {current.available ? (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E6DFD1] text-xs font-medium text-[#6E655E]">
                        <th className="py-3 pr-4">Expense Component</th>
                        <th className="py-3 text-right">Approximate Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6DFD1]/80">
                      {current.rows.map((row) => (
                        <tr key={row.label}>
                          <td className="py-3.5 pr-4 align-top">
                            <p className="font-medium text-[#14110F]">{row.label}</p>
                            {row.note && (
                              <p className="mt-1 text-xs leading-relaxed text-[#575049]">
                                {row.note}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 text-right font-mono text-sm font-medium text-[#14110F] tabular-nums whitespace-nowrap align-top">
                            {row.amount}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-white/75 font-semibold">
                        <td className="py-3.5 pr-4 text-[#14110F]">
                          Calculated Sum of Listed Components
                        </td>
                        <td className="py-3.5 text-right font-mono text-sm text-[#14110F] tabular-nums whitespace-nowrap">
                          {current.calculatedComponentTotal}
                        </td>
                      </tr>
                      <tr className="bg-[#FAF5EA] font-semibold">
                        <td className="py-3.5 pr-4 text-[#8A6522]">
                          Document-Stated Approximate Total
                        </td>
                        <td className="py-3.5 text-right font-mono text-sm text-[#8A6522] tabular-nums whitespace-nowrap">
                          {current.totalApproximate}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-6 rounded-lg border border-[#E6DFD1] bg-white p-6">
                  <p className="text-sm font-semibold text-[#14110F]">
                    {current.tier} Investment Breakdown: To be confirmed
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#575049]">
                    Verified capital investment components and totals for{' '}
                    <strong>{current.tier}</strong> markets are not confirmed in the currently
                    verified schedule and are intentionally marked{' '}
                    <strong>To be confirmed</strong>. No unverified rupee amounts are displayed or
                    estimated here.
                  </p>
                  {selectedTier === 'Tier 2' && (
                    <p className="mt-2 text-xs leading-relaxed text-[#575049]">
                      Note: Supplied showroom space norms for Tier 2 (Frontage 25–30 Sq. ft., Depth
                      70 Sq. ft., Showroom 1,500–2,000 Sq. ft.) remain visible in the Showroom
                      Space Specifications table alongside the clarification advisory.
                    </p>
                  )}
                </div>
              )}

              {/* Administrative Fees vs Security Money Distinction */}
              <div className="mt-6 rounded-lg border border-[#E6DFD1] bg-white p-4">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A433D]">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#14110F]">
                      Administrative Fees vs. Security Money Distinction
                    </p>
                    <p className="mt-1">{current.feeSecurityNote}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-4 border-t border-[#E6DFD1] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2 text-xs leading-relaxed text-[#575049]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]" aria-hidden="true" />
                  <span>
                    Figures are approximate reference estimates and subject to written company
                    confirmation.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleApplyClick}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#14110F] px-5 py-2.5 text-xs font-semibold text-[#D4AF63] transition-colors hover:bg-[#2A2521] cursor-pointer"
                >
                  <span>APPLY NOW ({selectedTier})</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Showroom & Workshop Space Specifications */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Showroom &amp; Workshop Space Specifications
              </h3>
              <p className="mt-1 text-sm text-[#575049]">
                Supplied frontage, depth, showroom, and workshop norms for Tier 1 and Tier 2
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6DFD1] text-xs font-medium text-[#6E655E]">
                      <th className="py-2.5 pr-3">Specification</th>
                      <th className="py-2.5 px-3">Tier 1</th>
                      <th className="py-2.5 pl-3">Tier 2</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DFD1]/80">
                    <tr>
                      <td className="py-3 pr-3 font-medium text-[#14110F]">Frontage</td>
                      <td className="py-3 px-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[0].frontage}
                      </td>
                      <td className="py-3 pl-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[1].frontage}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-3 font-medium text-[#14110F]">Depth</td>
                      <td className="py-3 px-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[0].depth}
                      </td>
                      <td className="py-3 pl-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[1].depth}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-3 font-medium text-[#14110F]">Showroom</td>
                      <td className="py-3 px-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[0].showroom}
                      </td>
                      <td className="py-3 pl-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[1].showroom}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-3 font-medium text-[#14110F]">
                        Total incl. Workshop
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[0].totalIncludingWorkshop}
                      </td>
                      <td className="py-3 pl-3 font-mono text-xs text-[#4A433D] tabular-nums whitespace-nowrap">
                        {SPACE_REQUIREMENTS[1].totalIncludingWorkshop}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 rounded-lg border border-[#D4AF63]/70 bg-[#FAF5EA] p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]"
                    aria-hidden="true"
                  />
                  <div className="text-xs leading-relaxed text-[#4A433D]">
                    <p className="font-semibold text-[#14110F]">
                      Space Inconsistency Flag — Written Clarification Required
                    </p>
                    <p className="mt-1">{SPACE_INCONSISTENCY_ADVISORY}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
