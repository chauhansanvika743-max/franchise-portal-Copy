export type ProvenanceLabel =
  | 'Supplied Document Figures'
  | 'Officially Published Reference'
  | 'Illustrative Estimate Only'
  | 'Independent Editorial Guide'
  | 'Unverified / Unavailable';

export type SearchIntentType =
  | 'Navigational / Hub'
  | 'Informational'
  | 'Commercial Investigation'
  | 'Transactional / Enquiry';

export interface RelatedGuideLink {
  path: string;
  anchorText: string;
  context: string;
}

export interface GuideSection {
  heading: string;
  provenance: ProvenanceLabel;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
  callout?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  sourceNote: string;
}

export interface SeoPageConfig {
  path: string;
  navLabel: string;
  breadcrumbLabel: string;
  primaryKeyword: string;
  searchIntent: SearchIntentType;
  title: string;
  description: string;
  keywords: string[];
  kicker: string;
  h1: string;
  intro: string;
  lastVerified: string;
  author: string;
  pageType: 'WebPage' | 'Article' | 'FAQPage' | 'ContactPage';
  sections: GuideSection[];
  faqs?: FaqItem[];
  relatedLinks: RelatedGuideLink[];
}

export const PORTAL_BRAND_NAME = 'Independent Jewellery Franchise Resource (India)';
export const OFFICIAL_REFERENCE_URL = 'https://www.kalyanjewellers.net/franchising.php';
export const OFFICIAL_ENQUIRY_EMAIL = 'franchisee.enquiry@kalyanjewellers.net';
export const LAST_VERIFIED_DATE = '2026-12-10';
export const EDITORIAL_AUTHOR = 'Franchise Research Desk · Independent Editorial Team';

export const SEO_PAGES: SeoPageConfig[] = [
  {
    path: '/',
    navLabel: 'Home',
    breadcrumbLabel: 'Home',
    primaryKeyword: 'Kalyan Jewellers Franchise',
    searchIntent: 'Navigational / Hub',
    title: 'Kalyan Jewellers Franchise Guide & Enquiry Info India',
    description:
      'Explore Kalyan Jewellers franchise investment, eligibility, showroom space, and 8 required documents. Independent guide with AI assistant and official links.',
    keywords: [
      'Kalyan Jewellers Franchise',
      'Jewellery Franchise Opportunities in India 2026',
      'Jewellery Business Investment',
    ],
    kicker: 'Independent Franchise Information Resource · India',
    h1: 'Jewellery Franchise Information & Enquiry Guide India',
    intro:
      'An independent educational portal organizing Kalyan Jewellers franchise Terms & Conditions, investment schedules, eligibility norms, document readiness, and official verification links.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'WebPage',
    sections: [
      {
        heading: 'Franchise Model Overview & Official Reference',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Kalyan Jewellers India Limited, headquartered in Thrissur, Kerala, traces its family business roots to 1908 and launched jewellery retail operations in 1993, reaching over 200 showrooms across India and the GCC as of March 31, 2026.',
          'Under the planned franchise framework focusing initially on non-southern regions and smaller cities, franchisees develop and operate showrooms according to company specifications under a 10-year Franchise Agreement.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-investment-information',
        anchorText: 'Franchise Investment Breakdown',
        context: 'Compare Tier 1 (₹7.5 Crore) and Tier 2 (₹2.5 Crore) capital schedules.',
      },
      {
        path: '/franchise-eligibility-criteria',
        anchorText: 'Applicant Eligibility Criteria',
        context: 'Review age, graduate qualification, residency, and CIBIL 700–900 norms.',
      },
      {
        path: '/contact-enquiry',
        anchorText: 'Preliminary Enquiry Form',
        context: 'Prepare your location readiness profile before official company submission.',
      },
    ],
  },
  {
    path: '/jewellery-franchise-information',
    navLabel: 'Franchise Info',
    breadcrumbLabel: 'Franchise Information Overview',
    primaryKeyword: 'Kalyan Jewellers Franchise Information',
    searchIntent: 'Informational',
    title: 'Kalyan Jewellers Franchise Model & Brand Overview India',
    description:
      'Understand the Kalyan Jewellers franchise operating model, 10-year agreement term, non-southern expansion focus, and official fraud alert verification steps.',
    keywords: [
      'Kalyan Jewellers franchise information',
      'jewellery franchise model India',
      'Kalyan Jewellers franchising',
    ],
    kicker: 'Model Architecture & Provenance · Guide 01',
    h1: 'Kalyan Jewellers Franchise Model & Overview',
    intro:
      'A structured breakdown of how the Kalyan Jewellers franchise framework operates in India, separating supplied Terms & Conditions clauses from independent verification reminders.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Company Heritage & Network Context',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Kalyan Jewellers India Limited operates in gold, diamond, and precious stones retail from its headquarters in Thrissur, Kerala.',
          'While the family business legacy dates back to 1908 and jewellery retail operations began in 1993, the company expanded to over 200 showrooms across India and GCC markets as of March 31, 2026.',
        ],
        bullets: [
          'Strategic franchise focus targets non-southern markets and smaller cities.',
          'Showrooms are built and operated strictly to company design, merchandising, and billing standards.',
          'All official franchise enquiries must go directly through kalyanjewellers.net/franchising.php.',
        ],
      },
      {
        heading: 'Official Anti-Fraud Verification',
        provenance: 'Officially Published Reference',
        paragraphs: [
          'Kalyan Jewellers publishes a Fraud Alert advising prospective applicants never to pay personal bank accounts or rely on unverified agents promising instant franchise allotment.',
        ],
        callout:
          'Verify all official communications against franchisee.enquiry@kalyanjewellers.net and https://www.kalyanjewellers.net/franchising.php.',
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-investment-information',
        anchorText: 'Tier 1 & Tier 2 Investment Details',
        context: 'Inspect component-wise fees, security deposit, and startup inventory.',
      },
      {
        path: '/jewellery-franchise-agreement-terms',
        anchorText: '10-Year Franchise Agreement Terms',
        context: 'Review exclusivity, Marketing Fund, and Thrissur arbitration terms.',
      },
    ],
  },
  {
    path: '/franchise-investment-information',
    navLabel: 'Investment',
    breadcrumbLabel: 'Investment Breakdown',
    primaryKeyword: 'Kalyan Jewellers Franchise Investment',
    searchIntent: 'Commercial Investigation',
    title: 'Kalyan Jewellers Franchise Investment: Tier 1 & Tier 2',
    description:
      'Detailed Kalyan Jewellers franchise investment schedule: Tier 1 approx ₹7.5 Crore, Tier 2 approx ₹2.5 Crore, adjustable admin fees, and refundable security.',
    keywords: [
      'Kalyan Jewellers franchise investment',
      'jewellery franchise investment India',
      'Kalyan Jewellers Tier 1 Tier 2 cost',
    ],
    kicker: 'Capital Schedule & Fee Rules · Guide 02',
    h1: 'Franchise Investment Schedule: Tier 1, Tier 2 & Tier 3',
    intro:
      'Examine each capital component printed in the supplied Terms & Conditions schedule, including Administrative Fees adjustability and Security Money terms.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Tier 1, Tier 2 & Tier 3 Capital Comparison',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'The supplied schedule lists approximate investment totals of ₹7.5 Crore for Tier 1 markets and ₹2.5 Crore for Tier 2 markets. For Tier 3 markets, the supplied table records NA.',
          'Actual outlays may increase or decrease depending on city, real estate dimensions, and company confirmation in the final written agreement.',
        ],
        table: {
          headers: ['Expense Head', 'Tier 1 Approx.', 'Tier 2 Approx.'],
          rows: [
            ['Administrative Fees', '₹5,90,000', '₹5,90,000'],
            ['License & Other Legal', '₹11,80,000', '₹11,80,000'],
            ['Security Money', '₹30,00,000', '₹20,00,000'],
            ['Interior & Infrastructure', '₹30,00,000', '₹15,00,000'],
            ['Startup Inventory', '₹6,50,00,000', '₹2,05,00,000'],
            ['Computer, Internet, Printer & Misc.', '₹8,00,000', '₹3,00,000'],
            ['Approximate Total Investment', '₹7.5 Crore', '₹2.5 Crore'],
          ],
        },
        callout:
          'Administrative Fees are described as adjustable against inventory ordering or interior infrastructure; Security Money is separate, non-adjustable, and refundable without interest subject to contract terms.',
      },
    ],
    relatedLinks: [
      {
        path: '/kalyan-jewellers-franchise-cost',
        anchorText: 'Cost Structure & Working Capital Notes',
        context: 'Understand fixed monthly operating expenses and inventory allocation.',
      },
      {
        path: '/showroom-space-requirements',
        anchorText: 'Showroom Space Requirements',
        context: 'Verify frontage, depth, and workshop area clarification advisory.',
      },
    ],
  },
  {
    path: '/kalyan-jewellers-franchise-cost',
    navLabel: 'Cost Analysis',
    breadcrumbLabel: 'Franchise Cost & Expenses',
    primaryKeyword: 'Kalyan Jewellers Franchise Cost',
    searchIntent: 'Commercial Investigation',
    title: 'Kalyan Jewellers Franchise Cost & Monthly Expenses Guide',
    description:
      'Review upfront franchise fees, security deposits, startup inventory share, and monthly operating expense heads for Tier 1 and Tier 2 jewellery showrooms.',
    keywords: [
      'Kalyan Jewellers franchise cost',
      'jewellery showroom operating expenses',
      'franchise security deposit India',
    ],
    kicker: 'Capital & Operating Outflows · Guide 03',
    h1: 'Franchise Cost Breakdown & Ongoing Operating Expenses',
    intro:
      'Beyond initial capital allocation, franchisees must budget for recurring showroom staffing, lease rent, utilities, software, and maintenance expenses.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Upfront Capital Allocation vs. Recurring Outflows',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'In both Tier 1 and Tier 2 schedules, initial inventory accounts for the overwhelming majority of capital (₹6.50 Crore in Tier 1 and ₹2.05 Crore in Tier 2).',
        ],
        bullets: [
          'Store Manager and Deputy Manager salaries',
          'Cashier and Salesperson salaries',
          'Kitchen staff, Security guards, and Sweepers',
          'Monthly showroom rent, software, maintenance, and miscellaneous overhead',
        ],
        callout:
          'Operating expense heads listed in the supplied material are estimates only; actual rent and payroll depend heavily on city tier and local commercial lease rates.',
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-royalty-and-returns',
        anchorText: 'Royalty Fees & Illustrative Returns',
        context: 'See how the 5% royalty and 76% materials cost appear in illustrative math.',
      },
      {
        path: '/franchise-investment-information',
        anchorText: 'Full Tier 1 & Tier 2 Table',
        context: 'Inspect every upfront capital row side by side.',
      },
    ],
  },
  {
    path: '/franchise-eligibility-criteria',
    navLabel: 'Eligibility',
    breadcrumbLabel: 'Eligibility Criteria',
    primaryKeyword: 'Kalyan Jewellers Franchise Eligibility',
    searchIntent: 'Informational',
    title: 'Kalyan Jewellers Franchise Eligibility Criteria & CIBIL Rules',
    description:
      'Check Kalyan Jewellers franchise eligibility rules: Indian residency, minimum age 22, Graduate qualification, 700–900 CIBIL score, and character standards.',
    keywords: [
      'Kalyan Jewellers franchise eligibility',
      'jewellery franchise CIBIL score',
      'franchise applicant qualification India',
    ],
    kicker: 'Applicant Qualification Rules · Guide 04',
    h1: 'Franchise Applicant Eligibility Criteria in India',
    intro:
      'Applicants may apply as individuals, firms, proprietorships, or companies, provided core residency, financial standing, education, and character benchmarks are satisfied.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Baseline Eligibility Benchmarks',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Meeting minimum criteria allows an enquiry to be evaluated, but final eligibility and territory approval rest solely with Kalyan Jewellers India Limited.',
        ],
        table: {
          headers: ['Criterion', 'Supplied Requirement'],
          rows: [
            ['Applicant Type', 'Individual, Firm, Proprietorship, Company or legally competent entity'],
            ['Residency & Nationality', 'Indian resident (for individual); nationality norms fulfilled'],
            ['Minimum Age', '22 years (individual applicant)'],
            ['Education', 'Minimum Graduate'],
            ['Credit Score', 'CIBIL score between 700 and 900'],
            ['Integrity & Aptitude', 'Clean record (no criminal history); interest in retail & service'],
          ],
        },
        callout:
          'Never treat meeting age, graduate degree, or CIBIL criteria as automatic approval.',
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-documents-checklist',
        anchorText: '8 Required Scanned Documents',
        context: 'Prepare PAN, identity proof, ITRs, bank statements, and 360° site video.',
      },
      {
        path: '/contact-enquiry',
        anchorText: 'Preliminary Readiness Form',
        context: 'Record your city and property readiness summary.',
      },
    ],
  },
  {
    path: '/franchise-documents-checklist',
    navLabel: 'Documents',
    breadcrumbLabel: 'Required Documents Checklist',
    primaryKeyword: 'Kalyan Jewellers Franchise Documents Required',
    searchIntent: 'Informational',
    title: '8 Required Documents for Kalyan Jewellers Franchise Enquiry',
    description:
      'Complete checklist of the 8 scanned documents needed for a Kalyan Jewellers franchise application, including 2-year ITRs, 3-month bank statement, and 360° video.',
    keywords: [
      'Kalyan Jewellers franchise documents',
      'jewellery franchise documents checklist',
      '360 degree showroom site video',
    ],
    kicker: 'Documentation Readiness · Guide 05',
    h1: '8 Required Documents for Franchise Evaluation',
    intro:
      'Clear scanned copies of the 8 listed documents—and an accompanying 360-degree walkthrough video of the proposed commercial site—prepare your enquiry for review.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Exact Scanned Documents Listed in Supplied Terms',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Only the 8 items listed below appear in the supplied documentation. Unlisted records such as GST certificates or GST returns should not be assumed mandatory unless requested directly by the company.',
        ],
        bullets: [
          '1. Aadhaar Card OR Voter ID Card OR Driving Licence',
          '2. PAN Card',
          '3. Proposed showroom land / commercial property documents',
          '4. Last educational qualification certificate (Graduate proof)',
          '5. Applicant bank statement (minimum 3 months)',
          '6. Income Tax Return (ITR) for the last 2 years',
          '7. One colour passport-size photograph',
          '8. 360-degree video of the proposed showroom site',
        ],
        callout:
          'Site visits are scheduled only after required documents including Registration, NOC, and License formalities are completed and verified.',
      },
    ],
    relatedLinks: [
      {
        path: '/showroom-space-requirements',
        anchorText: 'Showroom Space & Site Criteria',
        context: 'Review frontage, depth, and commercial visibility expectations.',
      },
      {
        path: '/apply-jewellery-franchise-guide',
        anchorText: 'Step-by-Step Application Guide',
        context: 'Follow the official enquiry workflow via kalyanjewellers.net.',
      },
    ],
  },
  {
    path: '/showroom-space-requirements',
    navLabel: 'Showroom Space',
    breadcrumbLabel: 'Showroom Space & Location',
    primaryKeyword: 'Kalyan Jewellers Franchise Showroom Space Requirements',
    searchIntent: 'Informational',
    title: 'Kalyan Jewellers Franchise Showroom Space & Location Guide',
    description:
      'Review Tier 1 and Tier 2 showroom frontage (25–30 sq ft), depth, retail area, and the written clarification advisory on printed workshop totals.',
    keywords: [
      'Kalyan Jewellers showroom space',
      'jewellery franchise property requirements',
      'showroom frontage depth sq ft',
    ],
    kicker: 'Commercial Real Estate Standards · Guide 06',
    h1: 'Showroom Space Specifications & Location Requirements',
    intro:
      'Selecting an accessible, compliant commercial property in a prime retail catchment is critical before signing any lease or purchase commitment.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Printed Space Table & Clarification Advisory',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'The supplied specification table prints the exact dimensions shown below. Notably, the "Total including Workshop" column appears smaller than the showroom area row in the original document.',
        ],
        table: {
          headers: ['Dimension', 'Tier 1', 'Tier 2'],
          rows: [
            ['Frontage', '25–30 Sq. ft.', '25–30 Sq. ft.'],
            ['Depth', '150 Sq. ft.', '70 Sq. ft.'],
            ['Showroom Area', '4,000–4,500 Sq. ft.', '1,500–2,000 Sq. ft.'],
            ['Total incl. Workshop (Printed)', '1,000–1,500 Sq. ft.', '500–700 Sq. ft.'],
          ],
        },
        callout:
          'Do not finalize or lease real estate without obtaining written clarification from Kalyan Jewellers regarding showroom vs. workshop square footage.',
      },
    ],
    relatedLinks: [
      {
        path: '/jewellery-franchise-india-locations',
        anchorText: 'Target City & Region Strategy',
        context: 'Understand non-southern expansion and Tier 1 / Tier 2 priorities.',
      },
      {
        path: '/franchise-documents-checklist',
        anchorText: 'Land Documents & 360° Video Guide',
        context: 'See what property files are needed prior to a site visit.',
      },
    ],
  },
  {
    path: '/franchise-royalty-and-returns',
    navLabel: 'Royalty & Returns',
    breadcrumbLabel: 'Royalty & Illustrative Returns',
    primaryKeyword: 'Kalyan Jewellers Franchise Royalty and Profit',
    searchIntent: 'Commercial Investigation',
    title: 'Kalyan Jewellers Franchise Royalty Fee & Illustrative Math',
    description:
      'Examine the 5% royalty fee, 76% materials cost assumption, and ₹13.10 Lakh illustrative profit example—with clear non-guarantee disclosures.',
    keywords: [
      'Kalyan Jewellers franchise royalty',
      'jewellery franchise profit margin India',
      'franchise illustrative returns',
    ],
    kicker: 'Unit Economics Disclosure · Guide 07',
    h1: 'Royalty Structure & Illustrative Financial Assumptions',
    intro:
      'Transparently evaluate how royalty fees and cost assumptions appear in supplied illustrative benchmarks without treating projections as guaranteed income.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Illustrative Monthly Benchmark Schedule',
        provenance: 'Illustrative Estimate Only',
        paragraphs: [
          'The supplied illustration assumes ₹5,00,000 daily gross sales (₹1,50,00,000 monthly gross sales) to demonstrate how cost of materials, royalty, and store overheads interact.',
        ],
        table: {
          headers: ['Illustrative Metric', 'Supplied Figure'],
          rows: [
            ['Daily Sales Assumption', '₹5,00,000'],
            ['Monthly Gross Sales Assumption', '₹1,50,00,000'],
            ['Materials Cost', '76%'],
            ['Royalty Fees', '5%'],
            ['Illustrative Monthly Net Profit', '₹13,10,000 (8.73%)'],
          ],
        },
        callout:
          'Illustrative assumptions only. Actual jewellery retail revenue, gold price margins, rent, and net profit vary significantly by location and are never guaranteed.',
      },
    ],
    relatedLinks: [
      {
        path: '/kalyan-jewellers-franchise-cost',
        anchorText: 'Operating Expense Heads',
        context: 'Review the recurring store staffing and lease obligations.',
      },
      {
        path: '/jewellery-franchise-agreement-terms',
        anchorText: 'Legal & Agreement Terms',
        context: 'Understand Marketing Fund contributions and contractual rules.',
      },
    ],
  },
  {
    path: '/jewellery-franchise-agreement-terms',
    navLabel: 'Agreement Terms',
    breadcrumbLabel: 'Agreement & Legal Terms',
    primaryKeyword: 'Kalyan Jewellers Franchise Agreement Terms',
    searchIntent: 'Informational',
    title: 'Jewellery Franchise Agreement Terms, Exclusivity & Legal',
    description:
      'Review the 10-year franchise agreement, sub-franchising restriction, 48-hour sold listing rule, privacy obligations, and Thrissur arbitration terms.',
    keywords: [
      'franchise agreement 10 years',
      'jewellery franchise legal terms India',
      'Thrissur arbitration franchise',
    ],
    kicker: 'Contractual & Compliance Rules · Guide 08',
    h1: 'Franchise Agreement Clauses, Listing Rules & Arbitration',
    intro:
      'Key contractual obligations covering brand licensing, exclusivity, customer request privacy, telephone monitoring, and dispute resolution.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Core Contractual Safeguards',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Every franchise relationship is governed strictly by the final executed Franchise Agreement. Applicants should consult qualified legal counsel before signing.',
        ],
        bullets: [
          '10-year Franchise Agreement term with trademark and manual rights',
          'Mandatory contribution to the Marketing Fund; no sub-franchising or competing brand operations',
          'Consignment jewellery postings prohibited; sold items must be withdrawn within 48 hours',
          'Customer data confidentiality and company control of enquiry sourcing',
          '30-day amendment notice window; binding arbitration in Thrissur, Kerala',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-support-and-training',
        anchorText: 'Company Support & Training',
        context: 'See what showroom launch and staff training obligations apply.',
      },
      {
        path: '/franchise-faq',
        anchorText: 'Franchise FAQs',
        context: 'Quick answers to common agreement and deposit questions.',
      },
    ],
  },
  {
    path: '/franchise-support-and-training',
    navLabel: 'Support & Training',
    breadcrumbLabel: 'Support & Training',
    primaryKeyword: 'Kalyan Jewellers Franchise Support and Training',
    searchIntent: 'Informational',
    title: 'Franchise Support, Showroom Design & Staff Training Guide',
    description:
      'Learn about the 7 franchisee support pillars: architectural layouts, showroom setup assistance, staff product training, sales guidance, and regional marketing.',
    keywords: [
      'jewellery franchise support training',
      'showroom layout design guidance',
      'Kalyan Jewellers franchise support',
    ],
    kicker: 'Operational Enablement · Guide 09',
    h1: 'Company Support, Layout Guidance & Staff Training',
    intro:
      'Approved franchisees receive structured guidance across architectural build-out, employee training, merchandising processes, and regional brand campaigns.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: '7 Documented Support Areas',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Showrooms must adhere to standardized brand aesthetics and service quality across every customer touchpoint.',
        ],
        bullets: [
          '1. Showroom drawings, layout, and interior design guidance',
          '2. Showroom development assistance aligned to company specifications',
          '3. Formal training programmes for showroom staff',
          '4. Product and customer-service training',
          '5. Sales process guidance',
          '6. Business development insights and strategies',
          '7. Regional advertising and marketing support',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/apply-jewellery-franchise-guide',
        anchorText: 'How to Apply Officially',
        context: 'Walk through document preparation and site visit stages.',
      },
      {
        path: '/franchise-investment-information',
        anchorText: 'Interior & Infrastructure Estimates',
        context: 'Check budgeted interior capital for Tier 1 and Tier 2.',
      },
    ],
  },
  {
    path: '/apply-jewellery-franchise-guide',
    navLabel: 'How to Apply',
    breadcrumbLabel: 'Application Process Guide',
    primaryKeyword: 'How to Apply for Kalyan Jewellers Franchise',
    searchIntent: 'Transactional / Enquiry',
    title: 'How to Apply for Kalyan Jewellers Franchise Safely India',
    description:
      'Step-by-step guide to preparing documents, checking eligibility, avoiding franchise scams, and submitting directly on kalyanjewellers.net/franchising.php.',
    keywords: [
      'apply Kalyan Jewellers franchise',
      'official Kalyan Jewellers franchise portal',
      'jewellery franchise application process',
    ],
    kicker: 'Step-by-Step Verification · Guide 10',
    h1: 'How to Prepare & Submit Your Franchise Application Safely',
    intro:
      'Follow a disciplined checklist from readiness verification to official company portal submission while protecting yourself against unauthorized intermediaries.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Recommended 5-Step Readiness Sequence',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Because this independent portal does not approve franchises or collect deposits, prospective applicants should use this workflow before reaching out to Kalyan Jewellers directly.',
        ],
        bullets: [
          'Step 1: Confirm capital capacity against Tier 1 (₹7.5 Cr) or Tier 2 (₹2.5 Cr) estimates.',
          'Step 2: Verify baseline eligibility (age 22+, Graduate, Indian resident, CIBIL 700–900).',
          'Step 3: Compile all 8 scanned documents plus a 360-degree site video.',
          'Step 4: Confirm Registration, NOC, and License readiness for site visit scheduling.',
          'Step 5: Submit directly via https://www.kalyanjewellers.net/franchising.php or email franchisee.enquiry@kalyanjewellers.net.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/contact-enquiry',
        anchorText: 'Preliminary Portal Enquiry Form',
        context: 'Log a readiness record and attach supporting files securely.',
      },
      {
        path: '/franchise-documents-checklist',
        anchorText: '8 Required Documents Checklist',
        context: 'Verify every document requirement before submitting.',
      },
    ],
  },
  {
    path: '/jewellery-franchise-india-locations',
    navLabel: 'Locations',
    breadcrumbLabel: 'India Location Strategy',
    primaryKeyword: 'Kalyan Jewellers Franchise Cities India',
    searchIntent: 'Commercial Investigation',
    title: 'Jewellery Franchise Expansion Cities & Location Guide India',
    description:
      'Explore Kalyan Jewellers regional franchise expansion focus across non-southern Indian states, smaller cities, main markets, and shopping malls.',
    keywords: [
      'Kalyan Jewellers franchise locations',
      'jewellery franchise non southern India',
      'Tier 2 Tier 3 jewellery franchise',
    ],
    kicker: 'Geographic Catchments · Guide 11',
    h1: 'India Expansion Focus & Location Selection Standards',
    intro:
      'Understand how regional expansion priorities and commercial catchment characteristics factor into franchise site evaluation across Indian states.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Regional Rollout & Property Catchment Criteria',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'According to the supplied Terms & Conditions overview, Kalyan Jewellers planned its franchise rollout with an initial focus on non-southern regions and smaller cities.',
        ],
        bullets: [
          'Property must be free from government objections or zoning restrictions.',
          'Preferred catchments include main high-street markets, established malls, and city centres.',
          'Territory availability is never publicly fixed and must be confirmed directly with the company.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/showroom-space-requirements',
        anchorText: 'Showroom Frontage & Area Norms',
        context: 'Inspect Tier 1 and Tier 2 property dimensions.',
      },
      {
        path: '/contact-enquiry',
        anchorText: 'Submit Proposed City Details',
        context: 'Record your proposed district and property profile for review.',
      },
    ],
  },
  {
    path: '/franchise-faq',
    navLabel: 'FAQs',
    breadcrumbLabel: 'Franchise FAQs',
    primaryKeyword: 'Kalyan Jewellers Franchise FAQ',
    searchIntent: 'Informational',
    title: 'Kalyan Jewellers Franchise FAQs: Cost, Deposit & Rules',
    description:
      'Clear answers to frequent questions about Kalyan Jewellers franchise investment, Tier 3 NA status, security money refunds, CIBIL score, and official application.',
    keywords: [
      'Kalyan Jewellers franchise FAQ',
      'is security money refundable',
      'Tier 3 franchise investment NA',
    ],
    kicker: 'Verified Answers · Guide 12',
    h1: 'Frequently Asked Questions About Kalyan Jewellers Franchising',
    intro:
      'Direct, grounded answers derived strictly from the supplied Terms & Conditions document and official published references.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'FAQPage',
    sections: [
      {
        heading: 'How Answers Are Sourced',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Each FAQ response below specifies whether the answer comes directly from supplied Terms & Conditions text, illustrative assumptions, or officially published company disclosures.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the approximate total investment for a Kalyan Jewellers franchise?',
        answer:
          'The supplied Terms & Conditions schedule lists approximately ₹7.5 Crore for Tier 1 cities (including ₹6.50 Crore startup inventory) and ₹2.5 Crore for Tier 2 cities (including ₹2.05 Crore startup inventory). Tier 3 is marked NA.',
        sourceNote: 'Supplied Terms & Conditions Investment Table',
      },
      {
        question: 'Is the franchise Security Money refundable or adjustable?',
        answer:
          'Security Money (₹30,00,000 for Tier 1; ₹20,00,000 for Tier 2) is separate, non-adjustable against other expenses, and described as refundable without interest at the end of the 10-year term or if the dealer chooses not to continue, subject to the signed agreement.',
        sourceNote: 'Supplied Terms & Conditions Investment Notes',
      },
      {
        question: 'Can the Administrative Fee be adjusted against other costs?',
        answer:
          'Yes. The ₹5,90,000 Administrative Fee is described in the supplied material as fully adjustable against inventory ordering or interior infrastructure development.',
        sourceNote: 'Supplied Terms & Conditions Investment Notes',
      },
      {
        question: 'What CIBIL score and education are required?',
        answer:
          'Individual applicants must be Indian residents aged at least 22 years, hold a minimum Graduate qualification, and maintain sound financial stability with a CIBIL score between 700 and 900.',
        sourceNote: 'Supplied Applicant Eligibility Standards',
      },
      {
        question: 'Where do I submit an official Kalyan Jewellers franchise application?',
        answer:
          'Official submissions must be made directly through Kalyan Jewellers at https://www.kalyanjewellers.net/franchising.php or via the published official email franchisee.enquiry@kalyanjewellers.net.',
        sourceNote: 'Official Kalyan Jewellers Franchising & Fraud Alert Page',
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-investment-information',
        anchorText: 'Detailed Tier 1 & Tier 2 Costs',
        context: 'View the full component-by-component capital breakdown.',
      },
      {
        path: '/contact-enquiry',
        anchorText: 'Preliminary Enquiry Desk',
        context: 'Record your enquiry and attach supporting readiness documents.',
      },
    ],
  },
  {
    path: '/contact-enquiry',
    navLabel: 'Contact',
    breadcrumbLabel: 'Contact & Preliminary Enquiry',
    primaryKeyword: 'Kalyan Jewellers Franchise Contact Enquiry',
    searchIntent: 'Transactional / Enquiry',
    title: 'Preliminary Franchise Enquiry Form & Official Contact Info',
    description:
      'Submit your preliminary jewellery franchise readiness enquiry with city, investment tier, and supporting document upload, plus official Kalyan Jewellers links.',
    keywords: [
      'Kalyan Jewellers franchise enquiry form',
      'franchisee.enquiry@kalyanjewellers.net',
      'jewellery franchise contact India',
    ],
    kicker: 'Enquiry Submission & Official Channel · Guide 13',
    h1: 'Preliminary Franchise Enquiry & Official Verification Contact',
    intro:
      'Prepare and log your preliminary franchise enquiry details below, or navigate directly to Kalyan Jewellers India Limited official franchising channels.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'ContactPage',
    sections: [
      {
        heading: 'Official Kalyan Jewellers Franchising Channels',
        provenance: 'Officially Published Reference',
        paragraphs: [
          'This portal is an independent informational tool. For authoritative franchise consideration, always verify correspondence and submit directly through official channels.',
        ],
        bullets: [
          'Official Franchising Webpage: https://www.kalyanjewellers.net/franchising.php',
          'Published Official Inquiry Email: franchisee.enquiry@kalyanjewellers.net',
          'Corporate Headquarters: Thrissur, Kerala, India',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-documents-checklist',
        anchorText: 'Check 8 Required Documents First',
        context: 'Ensure your scanned ID, PAN, ITRs, bank statements, and 360° video are ready.',
      },
      {
        path: '/franchise-eligibility-criteria',
        anchorText: 'Verify Eligibility Standards',
        context: 'Double-check CIBIL, age, and graduate qualification prerequisites.',
      },
    ],
  },
];

export const NOT_FOUND_PAGE: SeoPageConfig = {
  path: '/404',
  navLabel: 'Not Found',
  breadcrumbLabel: 'Page Not Found',
  primaryKeyword: '404 Not Found',
  searchIntent: 'Informational',
  title: 'Page Not Found | Independent Jewellery Franchise Resource',
  description:
    'The requested page could not be found. Browse verified Kalyan Jewellers franchise investment, eligibility, document, and enquiry guides.',
  keywords: ['404', 'Franchise Guide'],
  kicker: 'HTTP 404 · Resource Not Found',
  h1: 'This Franchise Resource Page Was Not Found',
  intro: 'Use the directory links below to open one of our verified jewellery franchise guides.',
  lastVerified: LAST_VERIFIED_DATE,
  author: EDITORIAL_AUTHOR,
  pageType: 'WebPage',
  sections: [],
  relatedLinks: [],
};

export const REDIRECT_MAP: Record<string, string> = {
  '/index.html': '/',
  '/home': '/',
  '/franchising': '/jewellery-franchise-information',
  '/franchise-info': '/jewellery-franchise-information',
  '/investment': '/franchise-investment-information',
  '/franchise-cost': '/kalyan-jewellers-franchise-cost',
  '/eligibility': '/franchise-eligibility-criteria',
  '/documents': '/franchise-documents-checklist',
  '/space': '/showroom-space-requirements',
  '/showroom-space': '/showroom-space-requirements',
  '/royalty': '/franchise-royalty-and-returns',
  '/agreement': '/jewellery-franchise-agreement-terms',
  '/support': '/franchise-support-and-training',
  '/apply': '/apply-jewellery-franchise-guide',
  '/locations': '/jewellery-franchise-india-locations',
  '/faq': '/franchise-faq',
  '/faqs': '/franchise-faq',
  '/contact': '/contact-enquiry',
  '/enquiry': '/contact-enquiry',
};

export function findSeoPage(pathname: string): SeoPageConfig | undefined {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return SEO_PAGES.find((p) => p.path === normalized);
}

export function buildStructuredDataJsonLd(page: SeoPageConfig, baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const pageUrl = `${cleanBase}${page.path === '/' ? '/' : page.path}`;

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebSite',
      '@id': `${cleanBase}/#website`,
      url: `${cleanBase}/`,
      name: PORTAL_BRAND_NAME,
      inLanguage: 'en-IN',
    },
    {
      '@type': page.pageType,
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': `${cleanBase}/#website` },
      dateModified: page.lastVerified,
      author: {
        '@type': 'Organization',
        name: page.author,
      },
    },
  ];

  if (page.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${cleanBase}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.breadcrumbLabel,
          item: pageUrl,
        },
      ],
    });
  }

  if (page.faqs && page.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}
