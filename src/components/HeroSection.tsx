import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { COMPANY_FACTS } from '../data/franchiseKnowledge';
import { trackEvent } from '../utils/analytics';
import heroShowroomWebp from '../assets/images/hero_jewellery_showroom_1796892692910.webp';
import heroShowroomJpg from '../assets/images/hero_jewellery_showroom_1796892692910.jpg';

interface HeroSectionProps {
  onExploreInformation: () => void;
  onJumpToAssistant: () => void;
  onApplyNow: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreInformation,
  onJumpToAssistant,
  onApplyNow,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="overview" className="border-b border-[#2D2621] bg-[#14110F] text-white">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="inline-flex w-fit items-center rounded-md border border-[#D4AF63]/40 bg-[#1E1A17] px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#D4AF63]">
              Jewellery Franchise India
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-balance">
              <span className="block text-white">Kalyan Jewellers India</span>{' '}
              <span className="block text-[#D4AF63]">Franchise Information</span>
            </h1>

            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#D8CFC0]">
              Explore Kalyan Jewellers franchise information, investment requirements, eligibility
              criteria, showroom specifications and enquiry guidance in India.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <button
                type="button"
                onClick={() => {
                  trackEvent('cta_click', { target: 'apply_now', placement: 'hero' });
                  onApplyNow();
                }}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF63] px-7 py-3 text-sm font-bold tracking-wide text-[#14110F] whitespace-nowrap shrink-0 shadow-lg shadow-[#D4AF63]/20 transition-all hover:bg-[#E0BE78] hover:shadow-[#D4AF63]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14110F] sm:w-auto cursor-pointer"
              >
                <span>APPLY NOW</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  trackEvent('cta_click', { target: 'explore_franchise_info', placement: 'hero' });
                  onExploreInformation();
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#D4AF63]/65 bg-[#1E1A17] px-5 py-3 text-sm font-semibold text-[#F3E9D2] whitespace-nowrap shrink-0 transition-colors hover:border-[#D4AF63] hover:bg-[#2A241E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14110F] sm:w-auto cursor-pointer"
              >
                <span>Explore Franchise Information</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  trackEvent('cta_click', { target: 'ai_assistant', placement: 'hero' });
                  onJumpToAssistant();
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border border-[#453B33] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:border-[#D4AF63] hover:text-[#D4AF63] transition-colors sm:w-auto cursor-pointer"
              >
                Ask AI Enquiry Assistant
              </button>
            </div>

            <div className="mt-6 flex items-start gap-2.5 border-t border-[#2D2621] pt-4 text-xs leading-relaxed text-[#D8CFC0]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF63]" aria-hidden="true" />
              <p>
                Independent information resource operated by{' '}
                <strong className="text-white">Jewellery Franchise India</strong>{' '}
                (jewelleryfranchiseindia.com). Not owned, operated, or officially authorized by
                Kalyan Jewellers India Limited.
              </p>
            </div>

            <div className="mt-3 text-xs leading-relaxed text-[#A89E92]">
              <span>Last verified: 2026</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-[#3A312B] bg-[#1E1A17]">
              {!imgError ? (
                <picture className="block h-full w-full">
                  <source srcSet={heroShowroomWebp} type="image/webp" />
                  <img
                    src={heroShowroomJpg}
                    alt="Luxury Indian gold and diamond jewellery showroom interior featuring travertine marble flooring, dark walnut counters, and warm display lighting"
                    width={1200}
                    height={900}
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover lg:h-full"
                  />
                </picture>
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-[#1E1A17] to-[#2C241E] p-8 text-center">
                  <span className="font-display text-3xl font-semibold text-[#D4AF63]">
                    Jewellery Franchise India
                  </span>
                  <span className="mt-2 text-sm text-[#D8CFC0]">
                    Independent Franchise Research &amp; Enquiry Resource
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-6 pb-5 pt-14">
                <p className="text-xs font-medium text-white/95">
                  Reference showcase illustrating standard luxury gold and diamond retail showroom architecture.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#2D2621] pt-8 md:grid-cols-4">
          {COMPANY_FACTS.map((fact) => (
            <div key={fact.label}>
              <p className="text-xs font-medium text-[#D4AF63]">{fact.label}</p>
              <p className="mt-1 font-display text-3xl font-semibold text-white tabular-nums">
                {fact.value}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#B8AEA2]">{fact.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
