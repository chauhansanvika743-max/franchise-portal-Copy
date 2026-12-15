import { useEffect } from 'react';
import {
  buildStructuredDataJsonLd,
  PORTAL_DOMAIN,
  type SeoPageConfig,
} from '../data/seoPages';

interface SeoHeadSyncProps {
  page: SeoPageConfig;
  isNotFound: boolean;
  isAdmin?: boolean;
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

export const SeoHeadSync: React.FC<SeoHeadSyncProps> = ({ page, isNotFound, isAdmin = false }) => {
  useEffect(() => {
    const origin = getCanonicalOrigin();
    const effectiveTitle = isAdmin
      ? 'Admin Enquiries Desk | Jewellery Franchise India'
      : page.title;
    const effectiveDesc = isAdmin
      ? 'Protected Supabase Admin Enquiry Management Portal.'
      : page.description;
    const canonicalUrl = `${origin}${page.path === '/' ? '/' : page.path}`;

    document.title = effectiveTitle;
    upsertMeta('meta[name="description"]', 'name', 'description', effectiveDesc);
    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      isAdmin ? 'noindex, nofollow' : isNotFound ? 'noindex, follow' : 'index, follow'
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
    if (isAdmin || isNotFound) {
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
    if (isAdmin || isNotFound) {
      existingJsonLd?.remove();
    } else {
      const jsonLdScript = existingJsonLd || document.createElement('script');
      jsonLdScript.setAttribute('type', 'application/ld+json');
      jsonLdScript.textContent = buildStructuredDataJsonLd(page, origin);
      if (!existingJsonLd) {
        document.head.appendChild(jsonLdScript);
      }
    }
  }, [page, isNotFound, isAdmin]);

  return null;
};
