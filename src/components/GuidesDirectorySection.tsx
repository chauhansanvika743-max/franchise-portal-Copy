import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SEO_PAGES } from '../data/seoPages';
import { trackEvent } from '../utils/analytics';

interface GuidesDirectorySectionProps {
  onNavigate: (path: string) => void;
}

export const GuidesDirectorySection: React.FC<GuidesDirectorySectionProps> = ({
  onNavigate,
}) => {
  const guides = SEO_PAGES.filter((p) => p.path !== '/' && p.category !== 'legal');

  return (
    <section id="guides" className="border-b border-[#E6DFD1] bg-white">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#8A6522]">
            Comprehensive Franchise Research Library
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F] sm:text-4xl text-balance">
            In-Depth Guides for Prospective Jewellery Franchisees
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4A433D]">
            Browse dedicated reference pages covering every stage of the franchise evaluation
            process in India—each separating supplied document figures from estimates and official
            company verification steps.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide, idx) => (
            <a
              key={guide.path}
              href={guide.path}
              onClick={(e) => {
                e.preventDefault();
                trackEvent('guide_card_click', { destination: guide.path });
                onNavigate(guide.path);
              }}
              className="group flex flex-col justify-between rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] p-6 transition-colors hover:border-[#8A6522] hover:bg-white"
            >
              <div>
                <p className="font-mono text-xs font-medium text-[#8A6522] tabular-nums">
                  {String(idx + 1).padStart(2, '0')} · {guide.pageType}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#14110F] group-hover:text-[#7C1D26] transition-colors">
                  {guide.breadcrumbLabel}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A433D]">
                  {guide.description}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#14110F] group-hover:text-[#7C1D26] transition-colors">
                <span>Read {guide.navLabel} Guide</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
