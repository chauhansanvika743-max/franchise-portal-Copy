import React, { useState } from 'react';
import { ChevronDown, ShieldAlert } from 'lucide-react';
import {
  GOVERNANCE_TERMS,
  ILLUSTRATIVE_RETURNS,
  OPERATING_EXPENSE_HEADS,
} from '../data/franchiseKnowledge';

export const GovernanceSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="governance" className="border-b border-[#E6DFD1] bg-white">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#8A6522]">
            Illustrative Benchmarks &amp; Agreement Terms
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F] sm:text-4xl text-balance">
            Royalty, Operating Expenses &amp; Legal Governance
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Illustrative Returns & Expenses */}
          <div className="lg:col-span-6 flex flex-col gap-8">
            <div className="rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Illustrative Business Assumptions
              </h3>
              <p className="mt-1 text-sm text-[#575049]">
                Reference figures printed in the supplied PDF example
              </p>

              <dl className="mt-5 divide-y divide-[#E6DFD1]/80">
                {ILLUSTRATIVE_RETURNS.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-sm text-[#4A433D]">{row.label}</dt>
                    <dd className="font-mono text-sm font-semibold text-[#14110F] tabular-nums whitespace-nowrap">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#D4AF63]/60 bg-white p-4">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6522]"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-[#4A433D]">
                  <strong>Non-Guarantee Notice:</strong> These figures are purely illustrative
                  assumptions from the supplied document. They do not represent guaranteed monthly
                  income, assured returns, or actual showroom performance.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Estimated Monthly Operating Expense Heads
              </h3>
              <p className="mt-1 text-sm text-[#575049]">
                Recurring cost categories outlined for Tier 1 and Tier 2 operations (actuals vary by
                city, rent, and staffing)
              </p>
              <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {OPERATING_EXPENSE_HEADS.map((expense) => (
                  <li
                    key={expense}
                    className="border-b border-[#E6DFD1]/70 py-2 text-sm text-[#3A342F]"
                  >
                    {expense}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Governance & Legal Terms Accordion */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Agreement, Listing &amp; Compliance Terms
              </h3>
              <p className="mt-1 text-sm text-[#575049]">
                Key operational, verification, and dispute resolution clauses
              </p>

              <div className="mt-6 divide-y divide-[#E6DFD1]">
                {GOVERNANCE_TERMS.map((item, idx) => {
                  const isOpen = openIndex === idx;
                  return (
                    <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex min-h-[44px] w-full items-center justify-between gap-4 py-1 text-left cursor-pointer"
                      >
                        <span className="text-base font-semibold text-[#14110F]">
                          {item.title}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#6E655E] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <ul className="mt-3 space-y-2.5 pl-1 text-sm leading-relaxed text-[#4A433D]">
                          {item.points.map((pt) => (
                            <li key={pt} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A059]"
                              />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="mt-6 border-t border-[#E6DFD1] pt-4 text-xs leading-relaxed text-[#6E655E]">
                For legal interpretation of any clause, refer to the actual signed Franchise
                Agreement and qualified legal counsel. Disputes are governed under binding
                arbitration in Thrissur, Kerala.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
