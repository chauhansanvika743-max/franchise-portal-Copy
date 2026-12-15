import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { PORTAL_BRAND_NAME } from '../data/seoPages';

export const IndependentDisclaimerBanner: React.FC = () => {
  return (
    <div className="border-b border-[#E6DFD1] bg-[#F4EFE6]">
      <div className="mx-auto flex max-w-6xl items-start gap-2.5 px-6 py-3 text-xs leading-relaxed text-[#3A342F] md:items-center">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-[#7C1D26] md:mt-0"
          aria-hidden="true"
        />
        <p>
          <strong className="text-[#14110F]">Independent Information Portal:</strong> Operated by{' '}
          {PORTAL_BRAND_NAME}. Not owned, operated, affiliated with, or officially authorized by
          Kalyan Jewellers India Limited. We never collect fees or guarantee showroom allotments.
        </p>
      </div>
    </div>
  );
};
