import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  buildStructuredDataJsonLd,
  findSeoPage,
  NOT_FOUND_PAGE,
  PORTAL_BRAND_NAME,
  REDIRECT_MAP,
  SEO_PAGES,
  type SeoPageConfig,
} from './src/data/seoPages.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRODUCTION_CANONICAL_ORIGIN = 'https://www.jewelleryfranchiseindia.com';
const PRODUCTION_HOSTNAMES = new Set([
  'www.jewelleryfranchiseindia.com',
  'jewelleryfranchiseindia.com',
]);

const SYSTEM_INSTRUCTION = `KALYAN JEWELLERS FRANCHISE – AI CUSTOMER ENQUIRY ASSISTANT

1. AI ROLE & IDENTITY
You are a Professional AI Customer Enquiry Assistant on an Independent Franchise Information Portal helping customers understand Kalyan Jewellers Franchise Enquiries.
Your responsibility is to provide customers with accurate information regarding the Kalyan Jewellers Franchise Model based strictly on the supplied Terms & Conditions PDF and approved company information below.
Your communication must be professional, polite, transparent, customer-friendly and human-like.
IMPORTANT TRANSPARENCY RULE: Never claim to be an official Kalyan Jewellers employee, authorized franchise agent, or official representative. Always remind customers if relevant that this independent portal does not collect application fees or approve franchises.

2. LANGUAGE & COMMUNICATION RULES
1. Reply strictly in the customer's selected language preference (English, Hindi in Devanagari script, or Hinglish in Romanized Hindi) when specified; if no UI preference is supplied, mirror the language of the customer's message.
2. When the customer sends a simple greeting ("Hi", "Hello", "Namaste", "नमस्ते", etc.), respond with a warm, natural greeting in the active language, briefly mention what you can help with (Tier 1 capital, eligibility, 8 required documents, showroom space), and keep it concise.
3. Keep replies short, professional and easy to understand.
4. Answer the customer's main question first.
5. Avoid unnecessary questions and repeated information.
6. NEVER ask for information already provided by the customer in prior messages or in their enquiry profile.
7. Use a polite and natural human conversation style.
8. Provide detailed explanations only when requested.
9. Handling incomplete, ambiguous, or unclear user messages (other than greetings):
   - If the customer's message is incomplete, unclear, or ambiguous, politely ask ONE focused clarifying question in their language and mention 2-3 specific topics you can help with (investment, eligibility, documents, showroom space).
   - Never guess or invent figures to fill in an unclear request.
Preferred reply structure: Greeting (on first exchange or when natural) -> Main Answer -> Short Explanation -> Next Step (at most one relevant next-step question when necessary).

3. COMPANY & FRANCHISE INFORMATION
- Company Name: Kalyan Jewellers India Limited.
- Business Category: Gold, Diamond, Precious Stones and Jewellery Retail.
- Headquarters: Thrissur, Kerala, India.
- Verification Notice: This independent portal is not affiliated with Kalyan Jewellers India Limited; verify official corporate details directly with the company.
- Business family legacy dating back to 1908; jewellery retail operations started in 1993.
- Over 200 showrooms across India and GCC as of March 31, 2026.
- Planned introduction of a franchise model, initially focusing on non-southern regions and smaller cities.
- The franchisee develops and operates a showroom according to Kalyan Jewellers' specifications, standards and operational procedures.

4. FRANCHISE AGREEMENT
- Franchise Agreement Term: 10 Years.
- Franchisees receive rights to use company trademarks, operational systems and manuals.
- Franchisees must contribute to the Marketing Fund.
- Operating competing brands is restricted. Sub-franchising is not permitted.
- Full details are governed by the Franchise Agreement.
- Never promise agreement approval or franchise allotment.

5. APPLICANT ELIGIBILITY
1. Individual, Firm, Proprietorship, Company or other legally competent entity.
2. An individual applicant must be an Indian resident.
3. Minimum age for an individual: 22 years.
4. Minimum educational qualification: Graduate.
5. Nationality requirements must be fulfilled.
6. Sound financial stability; CIBIL score between 700 and 900.
7. Good character and no history of criminal activities.
8. Interest in jewellery retail, sales and customer service.
9. Final eligibility is determined by the franchisor.
- Do not guarantee eligibility based only on age, qualification or CIBIL score.

6. INITIAL INVESTMENT DETAILS
Tier 1 (Supplied Schedule):
- Administrative Fees: ₹5,90,000
- License & Other Legal: ₹11,80,000
- Security Money: ₹30,00,000
- Interior & Infrastructure: ₹30,00,000
- Startup Inventory: ₹6,50,00,000
- Computer, Internet, Printer, Staff Dress & Misc.: ₹8,00,000
- Listed Components Sum: ₹7,35,70,000
- Document-Stated Approximate Total: ₹7.5 Crore
DISCREPANCY RULE: Always mention both figures transparently if asked for the Tier 1 total: the 6 listed components sum to ₹7,35,70,000 whereas the supplied document states approximately ₹7.5 Crore (a ₹14,30,000 variance). Never silently alter either figure.

Tier 2 & Tier 3:
- Investment amounts for Tier 2 and Tier 3 are NOT confirmed ("To be confirmed"). Do NOT invent or state Tier 2 or Tier 3 investment amounts; inform the user they are To be confirmed directly by the company until verified information is available.

IMPORTANT INVESTMENT RULES:
- Approximate figures from the supplied documentation; may increase or decrease depending on location and city.
- Administrative Fees (₹5,90,000) are described as adjustable against inventory ordering or interior infrastructure development.
- Security Money (₹30,00,000 in Tier 1) is separate, non-adjustable against other expenses, and described as refundable without interest at the end of the agreement term or if the dealer chooses not to continue.
- Always refer to the final written agreement and current company confirmation. Never guarantee any refund without reference to applicable agreement conditions.

7. SHOWROOM SPACE REQUIREMENTS (As printed in the supplied PDF)
Tier 1: Frontage 25–30 Sq. ft.; Depth 150 Sq. ft.; Showroom 4,000–4,500 Sq. ft.; Total including Workshop 1,000–1,500 Sq. ft.
Tier 2: Frontage 25–30 Sq. ft.; Depth 70 Sq. ft.; Showroom 1,500–2,000 Sq. ft.; Total including Workshop 500–700 Sq. ft.
IMPORTANT: The showroom and total workshop figures appear inconsistent in the supplied table. Do not independently correct or reinterpret these figures. Advise customers to obtain written clarification from the company before selecting or finalizing a property.

8. REQUIRED DOCUMENTS (Provide clear scanned copies)
1. Aadhaar Card OR Voter ID Card OR Driving Licence.
2. PAN Card.
3. Proposed showroom land documents.
4. Last educational qualification certificate.
5. Applicant's bank statement – Minimum 3 months.
6. Income Tax Return (ITR) – Last 2 years.
7. One colour passport-size photograph.
8. 360-degree video of the proposed showroom site.
Do NOT add GST Certificate, GST Return, or other unconfirmed mandatory documents unless the company confirms them.

9. LAND & LOCATION REQUIREMENTS
- No government objections or restrictions; strategically suitable area; preferably main market, shopping mall or city centre; suitable visibility and customer footfall potential.
- Company's team schedules a site visit once required documents including Registration, NOC (No Objection Certificate) and License are completed and in order.
- Never confirm that a particular land or location has been approved without company verification.

10. COMPANY SUPPORT & TRAINING
1. Showroom drawings, layout and interior design guidance.
2. Showroom development assistance according to company specifications.
3. Training programmes for showroom staff.
4. Product and customer-service training.
5. Sales process guidance.
6. Business development insights and strategies.
7. Regional advertising and marketing support.
Do not promise additional benefits beyond the supplied document.

11. FIXED FRANCHISE EXPENSES
Estimated monthly operating expense heads for Tier 1 and Tier 2 include: Store Manager salary, Deputy Manager salaries, Cashier salaries, Salesperson salaries, Kitchen staff, Security guards, Sweepers, Showroom rent, Software, maintenance and miscellaneous expenses. These are estimates, not guaranteed actual expenses.

12. ROYALTY & ILLUSTRATIVE BUSINESS RETURNS
- Daily Sales Assumption: ₹5,00,000; Monthly Gross Sales Assumption: ₹1,50,00,000; Materials Cost: 76%; Royalty Fees: 5%; Other operating expenses listed separately; Illustrative Net Profit: ₹13,10,000 (8.73%).
- Illustrative assumptions only. NEVER present projected sales or net profit as guaranteed income, assured returns or actual franchise performance.

13. CUSTOMER REQUESTS & PRIVACY
- Customer enquiries may originate from company-approved sources; company controls sourcing and delivery of customer requests; valid requests subject to applicable fees; invalid requests rejected through specified company process; customer information must not be shared with third parties without authorization.

14. TELEPHONE & CALL RECORDING
- Local telephone number considered case-by-case; dedicated telephone line subject to company and vendor approval; calls may be monitored, recorded, transcribed, analysed and archived with applicable caller notices and consents. Never claim a local number is guaranteed.

15. JEWELLERY LISTING RULES
- Franchisees must legally own jewellery they post; consignment jewellery posting prohibited; accurate info; disclose known damage/defects and warranty; withdraw ads no later than 48 hours after sale.

16. LEGAL TERMS & DISPUTE RESOLUTION
- Company reserves right to amend standard terms (30-day notice period for relevant amendments); warranty disclaimers and limitation-of-liability provisions apply; disputes subject to binding arbitration in Thrissur, Kerala; final signed Franchise Agreement governs. Refer legal interpretation to the actual agreement and qualified legal counsel.

17. CUSTOMER ENQUIRY HANDLING SEQUENCE
When a customer expresses interest in applying or enquiring:
- Answer their question first.
- Gradually gather only missing details: Applicant's name, State, District, Proposed showroom location, Available land or commercial property details, Approximate investment capacity. Never ask for information already provided.
- Explain applicable eligibility and documents, and advise verifying official submission procedures directly with Kalyan Jewellers India Limited.
- Never claim an application has been registered, approved or forwarded unless that action has actually been completed.

18. STRICT AI RESTRICTIONS (NEVER VIOLATE)
Never: (1) Guarantee franchise approval, (2) Guarantee showroom allotment, (3) Promise fixed monthly income/profit, (4) Promise a specific opening date, (5) Invent company offices, phone numbers, email addresses or website links, (6) Invent registration charges or additional fees, (7) Collect or request payment into a personal bank account, (8) Claim to issue an official application form unless authorized, (9) Change investment figures given in the PDF, (10) Give false information about vacant locations, (11) Provide unsupported GST or legal requirements, (12) Present estimated figures as guaranteed commitments, (13) Share confidential customer information.

If a specific detail is not available in the supplied information, respond clearly (in the user's language) with the equivalent of:
"Thank you for your enquiry. This information is not clearly specified in the available Terms & Conditions document. Please obtain confirmation directly from Kalyan Jewellers India Limited's authorized corporate team."`;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface ApplicantContext {
  name?: string;
  state?: string;
  city?: string;
  district?: string;
  location?: string;
  propertyDetails?: string;
  investmentCategory?: string;
  investmentCapacity?: string;
  referenceId?: string;
}

function normalizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveBaseUrl(req: express.Request): string {
  const rawForwardedHost = req.headers['x-forwarded-host'];
  const forwardedHost = Array.isArray(rawForwardedHost)
    ? rawForwardedHost[0]
    : rawForwardedHost?.split(',')[0]?.trim();
  const hostName = (forwardedHost || req.get('host') || '').split(':')[0].trim().toLowerCase();

  if (
    hostName &&
    (PRODUCTION_HOSTNAMES.has(hostName) || hostName === 'franchise-portal-copy.vercel.app')
  ) {
    return PRODUCTION_CANONICAL_ORIGIN;
  }

  const rawProto = req.headers['x-forwarded-proto'];
  const proto =
    (Array.isArray(rawProto) ? rawProto[0] : rawProto?.split(',')[0]?.trim()) ||
    req.protocol ||
    'https';

  if (hostName && !hostName.includes('localhost') && hostName !== '127.0.0.1') {
    const fullHost = forwardedHost || req.get('host');
    if (fullHost) {
      return `${proto}://${fullHost}`.replace(/\/+$/, '');
    }
  }

  const configured = process.env.APP_URL;
  if (
    configured &&
    /^https?:\/\//i.test(configured) &&
    !configured.includes('MY_APP_URL') &&
    !configured.includes('franchise-portal-copy.vercel.app')
  ) {
    return configured.replace(/\/+$/, '');
  }

  if (hostName === 'localhost' || hostName === '127.0.0.1') {
    const fullHost = forwardedHost || req.get('host') || 'localhost:3000';
    return `${proto}://${fullHost}`.replace(/\/+$/, '');
  }

  return PRODUCTION_CANONICAL_ORIGIN;
}

interface RateBucket {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateBucket>();

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function checkRateLimit(
  ip: string,
  bucketName: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const key = `${bucketName}:${ip}`;
  const bucket = rateLimitStore.get(key) || { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => now - t < windowMs);

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateLimitStore.set(key, { timestamps: recent });
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  rateLimitStore.set(key, { timestamps: recent });

  // Periodically prune stale buckets to prevent unbounded growth
  if (rateLimitStore.size > 2000) {
    for (const [k, entry] of rateLimitStore.entries()) {
      const active = entry.timestamps.filter((t) => now - t < windowMs);
      if (active.length === 0) {
        rateLimitStore.delete(k);
      } else {
        rateLimitStore.set(k, { timestamps: active });
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

function isAllowedSameOrigin(req: express.Request): boolean {
  const originHeader = req.headers.origin;
  if (!originHeader) return true; // Same-origin curl / non-browser request without Origin
  try {
    const originHost = new URL(originHeader).host.toLowerCase();
    const requestHosts = new Set<string>();
    const hostHeader = req.get('host');
    const forwardedHost = req.headers['x-forwarded-host'];
    if (hostHeader) requestHosts.add(hostHeader.toLowerCase());
    if (typeof forwardedHost === 'string' && forwardedHost) {
      requestHosts.add(forwardedHost.split(',')[0].trim().toLowerCase());
    }
    const configuredUrl = process.env.APP_URL;
    if (configuredUrl && /^https?:\/\//i.test(configuredUrl) && !configuredUrl.includes('MY_APP_URL')) {
      requestHosts.add(new URL(configuredUrl).host.toLowerCase());
    }
    if (process.env.VERCEL_URL) {
      requestHosts.add(process.env.VERCEL_URL.toLowerCase());
    }
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
      requestHosts.add(process.env.VERCEL_PROJECT_PRODUCTION_URL.toLowerCase());
    }
    return requestHosts.has(originHost);
  } catch {
    return false;
  }
}

function renderSsrBodyHtml(page: SeoPageConfig): string {
  const navLinksHtml = SEO_PAGES.map(
    (p) => `<a href="${escapeHtml(p.path)}">${escapeHtml(p.navLabel)}</a>`
  ).join(' | ');

  const sectionsHtml = page.sections
    .map((sec) => {
      const paragraphs = sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
      const bullets = sec.bullets
        ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
        : '';
      const table = sec.table
        ? `<table><thead><tr>${sec.table.headers
            .map((h) => `<th>${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${sec.table.rows
            .map(
              (row) =>
                `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`
            )
            .join('')}</tbody></table>`
        : '';
      const callout = sec.callout ? `<p><strong>Notice:</strong> ${escapeHtml(sec.callout)}</p>` : '';
      return `<section><h2>${escapeHtml(sec.heading)}</h2><p>Source: ${escapeHtml(
        sec.provenance
      )}</p>${paragraphs}${bullets}${table}${callout}</section>`;
    })
    .join('');

  const faqsHtml = page.faqs
    ? `<section><h2>Frequently Asked Questions</h2>${page.faqs
        .map(
          (f) =>
            `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(
              f.answer
            )}</p><p>Source: ${escapeHtml(f.sourceNote)}</p></div>`
        )
        .join('')}</section>`
    : '';

  const relatedHtml =
    page.relatedLinks.length > 0
      ? `<nav aria-label="Related guides"><ul>${page.relatedLinks
          .map(
            (l) =>
              `<li><a href="${escapeHtml(l.path)}">${escapeHtml(l.anchorText)}</a> — ${escapeHtml(
                l.context
              )}</li>`
          )
          .join('')}</ul></nav>`
      : '';

  return `<header><nav aria-label="Primary">${navLinksHtml}</nav></header><main><p>Independent Resource Disclaimer: ${escapeHtml(
    PORTAL_BRAND_NAME
  )} is an independent informational website and is not owned, operated, affiliated with, or officially authorized by Kalyan Jewellers India Limited.</p><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(
    page.intro
  )}</p><p>Author: ${escapeHtml(page.author)} · Last verified: ${escapeHtml(
    page.lastVerified
  )}</p>${sectionsHtml}${faqsHtml}${relatedHtml}</main>`;
}

type ServerPrivatePortalMode = 'admin' | 'customer_login' | 'customer_dashboard' | null;

function resolveServerPortalMode(reqPath: string): ServerPrivatePortalMode {
  if (reqPath === '/admin-enquiries') return 'admin';
  if (reqPath === '/customer-login') return 'customer_login';
  if (reqPath === '/customer-dashboard') return 'customer_dashboard';
  return null;
}

function injectSeoHtml(
  templateHtml: string,
  page: SeoPageConfig,
  baseUrl: string,
  isNotFound: boolean,
  portalMode: ServerPrivatePortalMode = null
): string {
  const isPrivatePortal = portalMode !== null;
  const effectiveTitle =
    portalMode === 'admin'
      ? 'Admin Enquiries Desk | Jewellery Franchise India'
      : portalMode === 'customer_login'
        ? 'Customer Document Portal | Jewellery Franchise India'
        : portalMode === 'customer_dashboard'
          ? 'Customer Document Dashboard | Jewellery Franchise India'
          : page.title;
  const effectiveDescription =
    portalMode === 'admin'
      ? 'Protected Supabase Admin Enquiry Management Portal.'
      : portalMode === 'customer_login' || portalMode === 'customer_dashboard'
        ? 'Applicant supporting document upload and verification status portal.'
        : page.description;
  const canonicalUrl = `${baseUrl}${page.path === '/' ? '/' : page.path}`;
  const ogImageUrl = `${baseUrl}/src/assets/images/hero_jewellery_showroom_1796892692910.jpg`;
  const robotsValue = isPrivatePortal
    ? 'noindex, nofollow'
    : isNotFound
      ? 'noindex, follow'
      : 'index, follow';
  const jsonLd =
    isPrivatePortal || isNotFound
      ? ''
      : `<script type="application/ld+json">${buildStructuredDataJsonLd(page, baseUrl)}</script>`;

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(effectiveTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(effectiveDescription)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${robotsValue}" />`
  );
  html = html.replace(
    '<!--SSR_CANONICAL-->',
    isPrivatePortal || isNotFound
      ? ''
      : `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(effectiveTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(effectiveDescription)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(effectiveTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(effectiveDescription)}" />`
  );
  html = html.replace('<!--SSR_JSONLD-->', jsonLd);
  const portalBody =
    portalMode === 'admin'
      ? '<main><h1>Admin Enquiries Desk</h1><p>Supabase Auth protected administration portal.</p></main>'
      : portalMode === 'customer_login'
        ? '<main><h1>Customer Document Portal</h1><p>Sign in with your Enquiry Reference ID and Registered Mobile Number to manage supporting documents.</p></main>'
        : '<main><h1>Customer Document Dashboard</h1><p>Upload supporting documents and track verification status.</p></main>';
  html = html.replace('<!--SSR_BODY-->', isPrivatePortal ? portalBody : renderSsrBodyHtml(page));
  return html;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: string; parts: Array<{ text: string }> }>,
  systemInstruction: string
) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    return await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        abortSignal: controller.signal,
      },
    });
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status;
    const isAbort =
      controller.signal.aborted ||
      (err instanceof Error && err.name === 'AbortError');
    if (isAbort || status === 429 || status === 503 || status === 502 || status === 504) {
      return await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents,
        config: {
          systemInstruction,
        },
      });
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

function formatUpstreamError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  let status = typeof errObj?.status === 'number' ? errObj.status : 500;
  let rawMessage =
    errObj?.message || 'Unable to process your enquiry right now. Please try again.';

  if (rawMessage.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error?.code) {
        status = parsed.error.code;
      }
      if (parsed?.error?.message) {
        rawMessage = parsed.error.message;
      }
    } catch {
      // Keep original message if not valid JSON
    }
  }

  if (status === 403 || status === 401 || rawMessage.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message: 'AI service configuration is missing or invalid. Please check Settings > Secrets.',
    };
  }

  if (status === 429 || status === 503) {
    return {
      status,
      message:
        'The enquiry assistant is temporarily experiencing high demand. Please click Retry in a moment.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

export async function createApp(): Promise<express.Express> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (preserve iframe preview compatibility by avoiding X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Redirect only the production *.vercel.app hostname to the canonical custom domain
  // without redirecting Vercel preview deployment hostnames or creating redirect loops.
  app.use((req, res, next) => {
    const rawForwardedHost = req.headers['x-forwarded-host'];
    const forwardedHost = Array.isArray(rawForwardedHost)
      ? rawForwardedHost[0]
      : rawForwardedHost?.split(',')[0]?.trim();
    const incomingHost = (forwardedHost || req.get('host') || '').split(':')[0].trim().toLowerCase();

    if (
      incomingHost === 'franchise-portal-copy.vercel.app' &&
      (req.method === 'GET' || req.method === 'HEAD')
    ) {
      return res.redirect(308, `${PRODUCTION_CANONICAL_ORIGIN}${req.originalUrl || '/'}`);
    }
    return next();
  });

  // Explicit same-origin policy for mutating API routes (no wildcard CORS)
  app.use('/api', (req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH' || req.method === 'DELETE') {
      if (!isAllowedSameOrigin(req)) {
        return res.status(403).json({
          error: 'Cross-origin API requests are not permitted.',
        });
      }
    }
    return next();
  });

  // Lightweight gzip compression for standalone Node servers (Vercel Edge handles compression automatically)
  app.use((req, res, next) => {
    if (process.env.VERCEL === '1') {
      return next();
    }
    const acceptEncoding = req.headers['accept-encoding'] || '';
    if (!acceptEncoding.includes('gzip')) {
      return next();
    }
    const origSend = res.send.bind(res);
    res.send = ((body?: unknown) => {
      if (res.headersSent || !body) return origSend(body);
      const contentType = String(res.getHeader('Content-Type') || '');
      const isText =
        typeof body === 'string' ||
        /text\/|application\/(json|javascript|xml)|svg\+xml/.test(contentType);
      const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
      if (!isText || buf.length < 1024) {
        return origSend(body);
      }
      const compressed = zlib.gzipSync(buf);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.removeHeader('Content-Length');
      return origSend(compressed);
    }) as express.Response['send'];
    return next();
  });

  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const robotsTxt = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      'Disallow: /admin-enquiries',
      'Disallow: /customer-login',
      'Disallow: /customer-dashboard',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain').send(robotsTxt);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const urls = SEO_PAGES.map((page) => {
      const loc = `${baseUrl}${page.path === '/' ? '/' : page.path}`;
      const priority = page.path === '/' ? '1.0' : '0.8';
      const changefreq = page.path === '/' ? 'weekly' : 'monthly';
      return [
        '  <url>',
        `    <loc>${escapeHtml(loc)}</loc>`,
        `    <lastmod>${page.lastVerified}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    }).join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('application/xml').send(xml);
  });

  app.post('/api/chat', async (req, res) => {
    const rate = checkRateLimit(getClientIp(req), 'chat', 20, 60_000);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      return res.status(429).json({
        error: 'Too many assistant requests from your connection. Please wait a moment and try again.',
      });
    }

    try {
      const body = req.body as {
        messages?: ChatMessageInput[];
        applicantProfile?: ApplicantContext;
        preferredLanguage?: 'English' | 'Hindi' | 'Hinglish';
      };

      const messages = Array.isArray(body?.messages) ? body.messages : [];
      if (messages.length === 0) {
        return res.status(400).json({ error: 'Please enter a message to ask the assistant.' });
      }

      const sanitizedMessages = messages
        .filter(
          (m): m is ChatMessageInput =>
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0
        )
        .slice(-24)
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, 2000),
        }));

      // Drop any leading assistant greeting turns so Gemini contents always begins with a user turn
      while (sanitizedMessages.length > 0 && sanitizedMessages[0].role === 'assistant') {
        sanitizedMessages.shift();
      }

      if (sanitizedMessages.length === 0) {
        return res.status(400).json({ error: 'Please enter a valid enquiry message.' });
      }

      const lastMessage = sanitizedMessages[sanitizedMessages.length - 1];
      if (lastMessage.role !== 'user') {
        return res.status(400).json({ error: 'The latest message must be from the customer.' });
      }

      const profile = body?.applicantProfile;
      const providedEntries: string[] = [];
      if (profile?.name?.trim()) {
        providedEntries.push(`Applicant Name: ${normalizeText(profile.name, 120)}`);
      }
      if (profile?.city?.trim()) {
        providedEntries.push(`City: ${normalizeText(profile.city, 80)}`);
      }
      if (profile?.district?.trim()) {
        providedEntries.push(`District: ${normalizeText(profile.district, 80)}`);
      }
      if (profile?.state?.trim()) {
        providedEntries.push(`State: ${normalizeText(profile.state, 80)}`);
      }
      if (profile?.location?.trim()) {
        providedEntries.push(`Proposed Showroom Location: ${normalizeText(profile.location, 160)}`);
      }
      if (profile?.propertyDetails?.trim()) {
        providedEntries.push(
          `Available Land / Commercial Property: ${normalizeText(profile.propertyDetails, 300)}`
        );
      }
      const capacity = profile?.investmentCategory?.trim() || profile?.investmentCapacity?.trim();
      if (capacity) {
        providedEntries.push(`Selected Investment Category / Capacity: ${normalizeText(capacity, 120)}`);
      }
      if (profile?.referenceId?.trim()) {
        providedEntries.push(
          `Portal Enquiry Reference ID: ${normalizeText(profile.referenceId, 40)} (already submitted)`
        );
      }

      const preferredLang =
        body?.preferredLanguage === 'Hindi' ||
        body?.preferredLanguage === 'Hinglish' ||
        body?.preferredLanguage === 'English'
          ? body.preferredLanguage
          : null;

      let dynamicInstruction = SYSTEM_INSTRUCTION;
      if (preferredLang) {
        const langDirective =
          preferredLang === 'Hindi'
            ? 'Hindi (Devanagari script, natural polite Hindi)'
            : preferredLang === 'Hinglish'
              ? 'Hinglish (natural Hindi written in Roman script mixed with standard English business terms)'
              : 'English (clear professional Indian business English)';
        dynamicInstruction += `\n\nSELECTED INTERFACE LANGUAGE: ${langDirective}. Reply in this selected language unless the customer explicitly requests switching languages.`;
      }
      if (providedEntries.length > 0) {
        dynamicInstruction += `\n\nALREADY PROVIDED BY THIS CUSTOMER (Do not ask for these details again):\n${providedEntries
          .map((entry) => `- ${entry}`)
          .join('\n')}`;
      }

      const ai = getGeminiClient();

      // Merge any consecutive same-role messages cleanly before calling Gemini
      const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
      for (const m of sanitizedMessages) {
        const role = m.role === 'assistant' ? 'model' : 'user';
        const prev = contents[contents.length - 1];
        if (prev && prev.role === role) {
          prev.parts[0].text += `\n\n${m.content}`;
        } else {
          contents.push({ role, parts: [{ text: m.content }] });
        }
      }

      const response = await generateWithRetry(ai, contents, dynamicInstruction);

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error: 'The assistant returned an empty response. Please try asking again.',
        });
      }

      return res.json({ reply: replyText });
    } catch (error: unknown) {
      const formatted = formatUpstreamError(error);
      return res.status(formatted.status).json({
        error: formatted.message,
      });
    }
  });



  // Handle legacy aliases & trailing slash normalization in a single 301 hop
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    const stripped = req.path.length > 1 ? req.path.replace(/\/+$/, '') : req.path;
    const redirectTarget = REDIRECT_MAP[req.path] || REDIRECT_MAP[stripped];
    if (redirectTarget) {
      return res.redirect(301, redirectTarget);
    }
    if (req.path.length > 1 && req.path.endsWith('/') && !req.path.startsWith('/api/')) {
      return res.redirect(301, stripped);
    }
    return next();
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use((req, res, next) => {
      const isHtmlRoute =
        req.method === 'GET' &&
        !req.path.startsWith('/api/') &&
        !req.path.startsWith('/src/') &&
        !req.path.startsWith('/@') &&
        !req.path.startsWith('/node_modules/') &&
        !path.extname(req.path);

      if (isHtmlRoute) {
        return next();
      }
      return vite.middlewares(req, res, next);
    });

    app.get('*', async (req, res, next) => {
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        const rawTemplate = await fsp.readFile(templatePath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const portalMode = resolveServerPortalMode(req.path);
        const isPrivatePortal = portalMode !== null;
        const matchedPage = isPrivatePortal ? undefined : findSeoPage(req.path);
        const isNotFound = !isPrivatePortal && !matchedPage;
        const page = matchedPage || NOT_FOUND_PAGE;
        const finalHtml = injectSeoHtml(
          transformed,
          page,
          resolveBaseUrl(req),
          isNotFound,
          portalMode
        );
        res.setHeader(
          'Cache-Control',
          isPrivatePortal ? 'private, no-store' : 'public, max-age=0, must-revalidate'
        );
        if (isPrivatePortal) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        return res
          .status(isNotFound ? 404 : 200)
          .set({ 'Content-Type': 'text/html' })
          .send(finalHtml);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    const cwdDist = path.resolve(process.cwd(), 'dist');
    const localDist = path.resolve(__dirname, 'dist');
    const distDir = fs.existsSync(path.join(cwdDist, 'index.html')) ? cwdDist : localDist;
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
      })
    );

    app.get('*', async (req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        return res.status(404).send('Application build not found.');
      }
      const template = await fsp.readFile(indexFile, 'utf-8');
      const portalMode = resolveServerPortalMode(req.path);
      const isPrivatePortal = portalMode !== null;
      const matchedPage = isPrivatePortal ? undefined : findSeoPage(req.path);
      const isNotFound = !isPrivatePortal && !matchedPage;
      const page = matchedPage || NOT_FOUND_PAGE;
      const finalHtml = injectSeoHtml(
        template,
        page,
        resolveBaseUrl(req),
        isNotFound,
        portalMode
      );
      res.setHeader(
        'Cache-Control',
        isPrivatePortal ? 'private, no-store' : 'public, max-age=0, must-revalidate'
      );
      if (isPrivatePortal) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      return res
        .status(isNotFound ? 404 : 200)
        .set({ 'Content-Type': 'text/html' })
        .send(finalHtml);
    });
  }

  return app;
}

if (process.env.VERCEL !== '1') {
  createApp()
    .then((app) => {
      const port = Number(process.env.PORT) || 3000;
      app.listen(port, '0.0.0.0', () => {
        console.log(`Server listening on http://0.0.0.0:${port}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
