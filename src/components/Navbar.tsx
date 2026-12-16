import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onJumpToAssistant: () => void;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Franchise Info', path: '/jewellery-franchise-information' },
  { label: 'Investment', path: '/franchise-investment-information' },
  { label: 'FAQs', path: '/franchise-faq' },
  { label: 'Document Portal', path: '/customer-login' },
  { label: 'Contact', path: '/contact-enquiry' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  onJumpToAssistant,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    trackEvent('nav_click', { destination: path });
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#2D2621] bg-[#14110F]/95 backdrop-blur-sm text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF63] rounded"
        >
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
            Jewellery Franchise India
          </span>
          <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-[#3A312B]" />
          <span className="hidden sm:inline-block text-xs font-medium tracking-wide text-[#D4AF63]">
            Kalyan Jewellers India
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D8CFC0]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = currentPath === link.path;
            return (
              <a
                key={link.path}
                href={link.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleNavClick(e, link.path)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#D4AF63] hover:underline underline-offset-4 decoration-[#D4AF63] ${
                  isActive ? 'text-[#D4AF63] underline underline-offset-4' : ''
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              trackEvent('cta_click', { target: 'ai_assistant', placement: 'navbar' });
              onJumpToAssistant();
            }}
            className="min-h-[40px] rounded-lg bg-[#D4AF63] px-5 py-2 text-sm font-semibold text-[#14110F] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E0BE78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14110F] cursor-pointer"
          >
            AI Assistant
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#3A312B] text-[#D8CFC0] hover:border-[#D4AF63] hover:text-white md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#2D2621] bg-[#14110F] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => handleNavClick(e, link.path)}
                className={`min-h-[44px] flex items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                  currentPath === link.path
                    ? 'bg-[#221D19] text-[#D4AF63]'
                    : 'text-[#E5DEC9] hover:bg-[#221D19] hover:text-[#D4AF63]'
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
