import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SEO_PAGES } from '../data/seoPages';

interface NotFoundViewProps {
  onNavigate: (path: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigate }) => {
  const guides = SEO_PAGES.filter((p) => p.path !== '/');

  return (
    <section className="bg-[#FAF8F5] py-16">
      <div className="mx-auto max-w-4xl px-6">
        <div className="rounded-xl border border-[#E6DFD1] bg-white p-8 sm:p-10">
          <p className="text-xs font-semibold text-[#7C1D26]">HTTP 404 · Page Not Found</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#14110F] sm:text-4xl">
            This Franchise Resource Page Was Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4A433D]">
            The address you requested does not match an active page on this portal. Return to the
            main guide or choose one of the verified franchise topics below.
          </p>

          <div className="mt-6">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#14110F] px-5 py-2.5 text-sm font-semibold text-[#D4AF63] hover:bg-[#2A2521] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Home</span>
            </a>
          </div>

          <div className="mt-10 border-t border-[#E6DFD1] pt-6">
            <h2 className="font-display text-xl font-semibold text-[#14110F]">
              Available Franchise Guides
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-sm">
              {guides.map((g) => (
                <li key={g.path}>
                  <a
                    href={g.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(g.path);
                    }}
                    className="text-[#4A433D] underline decoration-[#E6DFD1] underline-offset-4 hover:text-[#7C1D26] transition-colors"
                  >
                    {g.breadcrumbLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
