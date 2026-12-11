import React, { useState } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { INVESTMENT_DATA, SPACE_REQUIREMENTS } from '../data/franchiseKnowledge';

type TierKey = 'Tier 1' | 'Tier 2' | 'Tier 3';

export const InvestmentSection: React.FC = () => {
  const [selectedTier, setSelectedTier] = useState<TierKey>('Tier 1');
  const current = INVESTMENT_DATA[selectedTier];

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
            aria-label="City Tier Selection"
            className="inline-flex items-center gap-1 self-start rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-1"
          >
            {(['Tier 1', 'Tier 2', 'Tier 3'] as TierKey[]).map((tier) => (
              <button
                key={tier}
                role="tab"
                type="button"
                aria-selected={selectedTier === tier}
                onClick={() => setSelectedTier(tier)}
                className={`min-h-[40px] rounded-md px-4 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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
          {/* Investment Table */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6DFD1] pb-5">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                    {current.tier} Investment Schedule
                  </h3>
                  <p className="mt-1 text-sm text-[#575049]">{current.subtitle}</p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs font-medium text-[#6E655E]">
                    Approximate Total
                  </span>
                  <p className="font-display text-3xl font-semibold text-[#8A6522] tabular-nums">
                    {current.totalApproximate}
                  </p>
                </div>
              </div>

              {current.available ? (
                <div className="mt-4 overflow-x-auto">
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
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-6 rounded-lg border border-[#E6DFD1] bg-white p-6">
                  <p className="text-sm font-semibold text-[#14110F]">
                    Not Available (NA) in Supplied Document
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#575049]">
                    The supplied investment table lists Tier 3 as <strong>NA</strong>. An investment
                    estimate for Tier 3 cities cannot be provided from the current Terms &amp;
                    Conditions document. Please obtain written confirmation from Kalyan Jewellers&apos;
                    authorized team.
                  </p>
                </div>
              )}

              <div className="mt-6 flex items-start gap-3 border-t border-[#E6DFD1] pt-5 text-xs leading-relaxed text-[#575049]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]" aria-hidden="true" />
                <p>
                  Figures above are approximate estimates from the supplied PDF and may increase or
                  decrease depending on location and city. Administrative Fees are adjustable against
                  inventory ordering or interior infrastructure development, whereas Security Money is
                  non-adjustable and refundable without interest subject to written agreement
                  conditions.
                </p>
              </div>
            </div>
          </div>

          {/* Showroom Space Table */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Showroom Space Requirements
              </h3>
              <p className="mt-1 text-sm text-[#575049]">
                Figures printed in the supplied Terms &amp; Conditions table
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6DFD1] text-xs font-medium text-[#6E655E]">
                      <th className="py-2.5 pr-3">Dimension</th>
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

              <div className="mt-6 rounded-lg border border-[#D4AF63]/60 bg-[#FAF8F5] p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]"
                    aria-hidden="true"
                  />
                  <div className="text-xs leading-relaxed text-[#4A433D]">
                    <p className="font-semibold text-[#14110F]">
                      Written Clarification Required Before Property Selection
                    </p>
                    <p className="mt-1">
                      The showroom area and total area including workshop figures appear
                      inconsistent in the supplied PDF table. Please obtain written clarification
                      from Kalyan Jewellers before selecting or finalizing any commercial property.
                    </p>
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
