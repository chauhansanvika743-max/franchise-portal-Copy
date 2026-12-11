import React from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import {
  OFFICIAL_ENQUIRY_EMAIL,
  OFFICIAL_REFERENCE_URL,
  PORTAL_BRAND_NAME,
} from '../data/seoPages';
import { trackEvent } from '../utils/analytics';

export const IndependentDisclaimerBanner: React.FC = () => {
  return (
    <div className="border-b border-[#E6DFD1] bg-[#F4EFE6]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-3.5 text-xs leading-relaxed text-[#3A342F] md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#7C1D26]" aria-hidden="true" />
          <p>
            <strong className="text-[#14110F]">Independent Information Portal:</strong> Operated by{' '}
            {PORTAL_BRAND_NAME}. Not affiliated with or endorsed by Kalyan Jewellers India Limited.
            We never collect fees or guarantee allotments. Kalyan Jewellers publishes an official
            Fraud Alert against unauthorized third-party franchise offers (official inquiry:{' '}
            <span className="font-mono text-[#14110F]">{OFFICIAL_ENQUIRY_EMAIL}</span>).
          </p>
        </div>

        <a
          href={OFFICIAL_REFERENCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('official_portal_outbound', { placement: 'disclaimer_banner' })}
          className="inline-flex items-center gap-1.5 font-semibold text-[#7C1D26] underline decoration-[#B08B43] underline-offset-4 whitespace-nowrap shrink-0 hover:text-[#14110F] transition-colors"
        >
          <span>Visit Official Kalyan Jewellers Franchising</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
