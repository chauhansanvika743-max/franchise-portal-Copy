import { useEffect } from 'react';
import {
  buildStructuredDataJsonLd,
  PORTAL_DOMAIN,
  type SeoPageConfig,
} from '../data/seoPages';

export type PrivatePortalMode = 'admin' | 'customer_login' | 'customer_dashboard' | null;

interface SeoHeadSyncProps {
  page: SeoPageConfig;
  isNotFound: boolean;
  isAdmin?: boolean;
  portalMode?: PrivatePortalMode;
}

function getCanonicalOrigin(): string {
  const host = window.location.hostname.toLowerCase();
  if (
    host === 'www.jewelleryfranchiseindia.com' ||
    host === 'jewelleryfranchiseindia.com' ||
    host === 'franchise-portal-copy.vercel.app'
  ) {
    return PORTAL_DOMAIN.replace(/\/+$/, '');
  }
  return window.location.origin;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const SeoHeadSync: React.FC<SeoHeadSyncProps> = ({
  page,
  isNotFound,
  isAdmin = false,
  portalMode = null,
}) => {
  const effectivePortalMode: PrivatePortalMode = portalMode ?? (isAdmin ? 'admin' : null);

  useEffect(() => {
    const origin = getCanonicalOrigin();
    const isPrivatePortal = effectivePortalMode !== null;

    const effectiveTitle =
      effectivePortalMode === 'admin'
        ? 'Admin Enquiries Desk | Jewellery Franchise India'
        : effectivePortalMode === 'customer_login'
          ? 'Customer Document Portal | Jewellery Franchise India'
          : effectivePortalMode === 'customer_dashboard'
            ? 'Customer Document Dashboard | Jewellery Franchise India'
            : page.title;

    const effectiveDesc =
      effectivePortalMode === 'admin'
        ? 'Protected Supabase Admin Enquiry Management Portal.'
        : effectivePortalMode === 'customer_login' || effectivePortalMode === 'customer_dashboard'
          ? 'Applicant supporting document upload and verification status portal.'
          : page.description;

    const canonicalPath =
      effectivePortalMode === 'admin'
        ? '/admin-enquiries'
        : effectivePortalMode === 'customer_login'
          ? '/customer-login'
          : effectivePortalMode === 'customer_dashboard'
            ? '/customer-dashboard'
            : page.path === '/'
              ? '/'
              : page.path;

    const canonicalUrl = `${origin}${canonicalPath}`;

    document.title = effectiveTitle;
    upsertMeta('meta[name="description"]', 'name', 'description', effectiveDesc);
    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      isPrivatePortal ? 'noindex, nofollow' : isNotFound ? 'noindex, follow' : 'index, follow'
    );
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', effectiveTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', effectiveDesc);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta(
      'meta[property="og:image"]',
      'property',
      'og:image',
      `${origin}/src/assets/images/hero_jewellery_showroom_1796892692910.jpg`
    );
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', effectiveTitle);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', effectiveDesc);

    const existingCanonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (isPrivatePortal || isNotFound) {
      existingCanonical?.remove();
    } else {
      const canonical = existingCanonical || document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = canonicalUrl;
      if (!existingCanonical) {
        document.head.appendChild(canonical);
      }
    }

    const existingJsonLd = document.head.querySelector('script[type="application/ld+json"]');
    if (isPrivatePortal || isNotFound) {
      existingJsonLd?.remove();
    } else {
      const jsonLdScript = existingJsonLd || document.createElement('script');
      jsonLdScript.setAttribute('type', 'application/ld+json');
      jsonLdScript.textContent = buildStructuredDataJsonLd(page, origin);
      if (!existingJsonLd) {
        document.head.appendChild(jsonLdScript);
      }
    }
  }, [page, isNotFound, effectivePortalMode]);

  return null;
};
