import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink } from 'lucide-react';
import {
  OFFICIAL_REFERENCE_URL,
  SEO_PAGES,
  type SeoPageConfig,
} from '../data/seoPages';
import { trackEvent } from '../utils/analytics';
import { FranchiseEnquiryForm } from './FranchiseEnquiryForm';
import type { AssistantApplicantContext } from './EnquiryAssistant';

interface AuthorityGuideViewProps {
  page: SeoPageConfig;
  onNavigate: (path: string) => void;
  onJumpToAssistant: () => void;
  onApplyNow: () => void;
  onContextUpdate: (ctx: AssistantApplicantContext) => void;
  selectedTier?: 'Tier 1' | 'Tier 2' | 'Tier 3';
  onTierChange?: (tier: 'Tier 1' | 'Tier 2' | 'Tier 3') => void;
}

export const AuthorityGuideView: React.FC<AuthorityGuideViewProps> = ({
  page,
  onNavigate,
  onJumpToAssistant,
  onApplyNow,
  onContextUpdate,
  selectedTier,
  onTierChange,
}) => {
  const guidePages = SEO_PAGES.filter((p) => p.path !== '/' && p.category !== 'legal');
  const legalPages = SEO_PAGES.filter((p) => p.category === 'legal');
  const activeSequence = page.category === 'legal' ? legalPages : guidePages;
  const currentIdx = activeSequence.findIndex((p) => p.path === page.path);
  const nextGuide =
    currentIdx >= 0 ? activeSequence[(currentIdx + 1) % activeSequence.length] : activeSequence[0];
  const prevGuide = currentIdx > 0 ? activeSequence[currentIdx - 1] : null;

  useEffect(() => {
    trackEvent('guide_view', {
      guide_path: page.path,
      primary_keyword: page.primaryKeyword,
    });
  }, [page.path, page.primaryKeyword]);

  return (
    <article className="bg-[#FAF8F5]">
      {/* Breadcrumb & Header Band */}
      <div className="border-b border-[#2D2621] bg-[#14110F] text-white">
        <div className="mx-auto max-w-6xl px-6 py-12 lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#B8AEA2]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#D4AF63] transition-colors"
            >
              Home
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-[#6E655E]" aria-hidden="true" />
            <span className="text-[#D4AF63]">{page.breadcrumbLabel}</span>
          </nav>

          <p className="text-sm font-medium text-[#D4AF63]">{page.kicker}</p>
          <h1 className="mt-2 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-white text-balance">
            {page.h1}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#D8CFC0]">{page.intro}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#A89E92]">
            <span>{page.author}</span>
            <span aria-hidden="true">·</span>
            <span>Last verified: {page.lastVerified}</span>
            <span aria-hidden="true">·</span>
            <a
              href={OFFICIAL_REFERENCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('official_portal_outbound', { placement: 'guide_header' })}
              className="inline-flex items-center gap-1 text-[#D4AF63] underline underline-offset-4 hover:text-white transition-colors"
            >
              <span>Official Kalyan Jewellers Reference</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            {page.sections.map((section) => (
              <section
                key={section.heading}
                className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8"
              >
                <p className="text-xs font-medium text-[#8A6522]">
                  Source classification: {section.provenance}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#14110F] sm:text-3xl">
                  {section.heading}
                </h2>

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#3A342F] sm:text-base">
                  {section.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>

                {section.bullets && (
                  <ul className="mt-5 space-y-2.5 border-t border-[#E6DFD1]/80 pt-5 text-sm leading-relaxed text-[#2A2521]">
                    {section.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B08B43]"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="mt-6 overflow-x-auto rounded-lg border border-[#E6DFD1]">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-[#FAF8F5]">
                        <tr className="border-b border-[#E6DFD1] text-xs font-semibold text-[#575049]">
                          {section.table.headers.map((h) => (
                            <th key={h} className="px-4 py-3">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E6DFD1]/80">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 ${
                                  cIdx === 0
                                    ? 'font-medium text-[#14110F]'
                                    : 'font-mono text-xs text-[#3A342F] tabular-nums whitespace-nowrap'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.callout && (
                  <div className="mt-6 rounded-lg border border-[#D4AF63]/60 bg-[#FAF8F5] p-4 text-xs leading-relaxed text-[#3A342F]">
                    <strong className="text-[#14110F]">Important Advisory:</strong>{' '}
                    {section.callout}
                  </div>
                )}
              </section>
            ))}

            {page.faqs && page.faqs.length > 0 && (
              <section className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
                <h2 className="font-display text-2xl font-semibold text-[#14110F] sm:text-3xl">
                  Detailed Questions &amp; Factual Answers
                </h2>
                <div className="mt-6 divide-y divide-[#E6DFD1]">
                  {page.faqs.map((faq) => (
                    <div key={faq.question} className="py-5 first:pt-0 last:pb-0">
                      <h3 className="text-base font-semibold text-[#14110F]">{faq.question}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#3A342F]">{faq.answer}</p>
                      <p className="mt-2 text-xs text-[#6E655E]">Reference: {faq.sourceNote}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {page.relatedLinks.length > 0 && (
              <section
                aria-label="Related franchise guides"
                className="rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8"
              >
                <h2 className="font-display text-2xl font-semibold text-[#14110F]">
                  Continue Your Franchise Research
                </h2>
                <ul className="mt-4 divide-y divide-[#E6DFD1]/80 text-sm">
                  {page.relatedLinks.map((link) => (
                    <li key={link.path} className="py-3 first:pt-0 last:pb-0">
                      <a
                        href={link.path}
                        onClick={(e) => {
                          e.preventDefault();
                          trackEvent('internal_link_click', {
                            from: page.path,
                            to: link.path,
                          });
                          onNavigate(link.path);
                        }}
                        className="font-semibold text-[#7C1D26] underline decoration-[#D4AF63] underline-offset-4 hover:text-[#14110F] transition-colors"
                      >
                        Explore {link.anchorText}
                      </a>
                      <p className="mt-1 text-xs text-[#4A433D]">{link.context}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Next / Previous Contextual Internal Links */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E6DFD1] pt-6">
              {prevGuide ? (
                <a
                  href={prevGuide.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(prevGuide.path);
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#14110F] hover:text-[#7C1D26] transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{prevGuide.breadcrumbLabel}</span>
                </a>
              ) : (
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#14110F] hover:text-[#7C1D26] transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Portal Home</span>
                </a>
              )}

              <a
                href={nextGuide.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(nextGuide.path);
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#7C1D26] hover:text-[#14110F] transition-colors"
              >
                <span>Next: {nextGuide.breadcrumbLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Authority Directory & Assistant CTA */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-[#2D2621] bg-[#14110F] p-6 text-white">
              <h2 className="font-display text-2xl font-semibold text-[#D4AF63]">
                Need Specific Answers?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#D8CFC0]">
                Ask our multilingual AI Customer Enquiry Assistant in English, Hindi, or Hinglish
                for immediate answers grounded in the Terms &amp; Conditions.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('cta_click', { target: 'apply_now', source: page.path });
                    onApplyNow();
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF63] px-4 py-2 text-xs font-semibold text-[#14110F] hover:bg-[#E0BE78] transition-colors cursor-pointer"
                >
                  <span>APPLY NOW</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('cta_click', { target: 'ai_assistant', source: page.path });
                    onJumpToAssistant();
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#453B33] px-4 py-2 text-xs font-semibold text-white hover:border-[#D4AF63] hover:text-[#D4AF63] transition-colors cursor-pointer"
                >
                  <span>Open AI Enquiry Assistant</span>
                </button>
              </div>
            </div>

            <nav
              aria-label="Legal and Privacy Policies"
              className="rounded-xl border border-[#E6DFD1] bg-white p-6"
            >
              <h2 className="font-display text-xl font-semibold text-[#14110F]">
                Legal &amp; Privacy Policies
              </h2>
              <ul className="mt-4 divide-y divide-[#E6DFD1]/70 text-sm">
                {legalPages.map((lp) => {
                  const active = lp.path === page.path;
                  return (
                    <li key={lp.path}>
                      <a
                        href={lp.path}
                        aria-current={active ? 'page' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(lp.path);
                        }}
                        className={`block py-2.5 transition-colors ${
                          active
                            ? 'font-semibold text-[#7C1D26]'
                            : 'text-[#4A433D] hover:text-[#14110F]'
                        }`}
                      >
                        {lp.breadcrumbLabel}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <nav
              aria-label="Franchise Guides Directory"
              className="rounded-xl border border-[#E6DFD1] bg-white p-6"
            >
              <h2 className="font-display text-xl font-semibold text-[#14110F]">
                All Franchise Guides
              </h2>
              <ul className="mt-4 divide-y divide-[#E6DFD1]/70 text-sm">
                {guidePages.map((g) => {
                  const active = g.path === page.path;
                  return (
                    <li key={g.path}>
                      <a
                        href={g.path}
                        aria-current={active ? 'page' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(g.path);
                        }}
                        className={`block py-2.5 transition-colors ${
                          active
                            ? 'font-semibold text-[#7C1D26]'
                            : 'text-[#4A433D] hover:text-[#14110F]'
                        }`}
                      >
                        {g.breadcrumbLabel}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      </div>

      {page.path === '/contact-enquiry' && (
        <div className="border-t border-[#E6DFD1]">
          <FranchiseEnquiryForm
            onContextUpdate={onContextUpdate}
            selectedTier={selectedTier}
            onTierChange={onTierChange}
            onNavigate={onNavigate}
          />
        </div>
      )}
    </article>
  );
};
