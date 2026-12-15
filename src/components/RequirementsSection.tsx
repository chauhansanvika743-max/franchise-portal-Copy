import React, { useEffect, useState } from 'react';
import { Check, Square } from 'lucide-react';
import {
  ELIGIBILITY_REQUIREMENTS,
  REQUIRED_DOCUMENTS,
  SUPPORT_ITEMS,
} from '../data/franchiseKnowledge';
import heritageCraftWebp from '../assets/images/heritage_gold_craftsmanship_1796892691806.webp';
import heritageCraftJpg from '../assets/images/heritage_gold_craftsmanship_1796892691806.jpg';

const DOC_STORAGE_KEY = 'kj_franchise_doc_checklist_v1';

export const RequirementsSection: React.FC = () => {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(DOC_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(checkedDocs));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedDocs]);

  const toggleDoc = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = REQUIRED_DOCUMENTS.filter((d) => checkedDocs[d.id]).length;

  return (
    <section id="requirements" className="border-b border-[#E6DFD1] bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#8A6522]">
            Applicant Standards &amp; Documentation
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F] sm:text-4xl text-balance">
            Eligibility Criteria, Documents &amp; Company Support
          </h2>
        </div>

        {/* Eligibility + Documents */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Eligibility */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Applicant Eligibility Standards
              </h3>
              <p className="mt-1 text-sm text-[#575049]">
                Key baseline criteria specified in the Terms &amp; Conditions PDF
              </p>

              <dl className="mt-6 divide-y divide-[#E6DFD1]/80">
                {ELIGIBILITY_REQUIREMENTS.map((item, idx) => (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                    <dt className="text-sm font-semibold text-[#14110F]">
                      <span className="mr-2 font-mono text-xs text-[#8A6522] tabular-nums">
                        0{idx + 1}.
                      </span>
                      {item.title}
                    </dt>
                    <dd className="mt-1 pl-7 text-sm leading-relaxed text-[#4A433D]">
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-6 border-t border-[#E6DFD1] pt-4 text-xs leading-relaxed text-[#6E655E]">
                Meeting age, educational qualification, or CIBIL criteria does not guarantee
                approval. Final applicant eligibility is determined solely by the franchisor.
              </p>
            </div>
          </div>

          {/* Interactive Required Documents Checklist */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                    Required Documents Checklist
                  </h3>
                  <p className="mt-1 text-sm text-[#575049]">
                    Prepare clear scanned copies of the 8 listed documents
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#8A6522] tabular-nums">
                  {completedCount}/{REQUIRED_DOCUMENTS.length} ready
                </span>
              </div>

              <ul className="mt-5 divide-y divide-[#E6DFD1]/80">
                {REQUIRED_DOCUMENTS.map((doc, idx) => {
                  const isChecked = Boolean(checkedDocs[doc.id]);
                  return (
                    <li key={doc.id}>
                      <button
                        type="button"
                        onClick={() => toggleDoc(doc.id)}
                        aria-pressed={isChecked}
                        className="flex min-h-[44px] w-full items-start gap-3.5 py-3 text-left transition-colors hover:bg-[#FAF8F5] rounded px-2 -mx-2 cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                            isChecked
                              ? 'border-[#14110F] bg-[#14110F] text-[#D4AF63]'
                              : 'border-[#C7BDAF] bg-white text-transparent'
                          }`}
                        >
                          {isChecked ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Square className="h-3.5 w-3.5 opacity-0" aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-sm font-medium ${
                              isChecked ? 'text-[#6E655E] line-through' : 'text-[#14110F]'
                            }`}
                          >
                            {idx + 1}. {doc.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#575049]">
                            {doc.detail}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-5 border-t border-[#E6DFD1] pt-4 text-xs leading-relaxed text-[#6E655E]">
                Only the 8 documents above are listed in the supplied PDF. Do not treat GST
                certificates, GST returns, or additional financial records as mandatory unless
                explicitly confirmed by the company.
              </p>
            </div>
          </div>
        </div>

        {/* Company Support + Craftsmanship Visual */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-[#E6DFD1] bg-[#1E1A17]">
              {!imgError ? (
                <picture className="block h-full w-full">
                  <source srcSet={heritageCraftWebp} type="image/webp" />
                  <img
                    src={heritageCraftJpg}
                    alt="Intricate 22K Indian gold and diamond necklace displayed on raw ivory silk and natural travertine stone"
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center p-8 text-center">
                  <p className="font-display text-2xl font-semibold text-[#D4AF63]">
                    Heritage Jewellery Standards
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full rounded-xl border border-[#E6DFD1] bg-white p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Company Support &amp; Training Framework
              </h3>
              <p className="mt-1 text-sm text-[#575049]">
                Standard assistance areas outlined for approved franchisees in the supplied document
              </p>

              <ol className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                {SUPPORT_ITEMS.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 border-b border-[#E6DFD1]/70 pb-3 text-sm text-[#3A342F]"
                  >
                    <span className="font-mono text-xs font-semibold text-[#8A6522] tabular-nums mt-0.5">
                      0{idx + 1}
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ol>

              <p className="mt-6 text-xs leading-relaxed text-[#6E655E]">
                All support obligations, timelines, and operational guidelines remain subject to the
                final signed Franchise Agreement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
