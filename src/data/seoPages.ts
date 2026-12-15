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
  category?: 'guide' | 'legal';
  sections: GuideSection[];
  faqs?: FaqItem[];
  relatedLinks: RelatedGuideLink[];
}

export const PORTAL_BRAND_NAME = 'Jewellery Franchise India';
export const PORTAL_DOMAIN = 'https://www.jewelleryfranchiseindia.com/';
export const LAST_VERIFIED_DATE = '2026';
export const EDITORIAL_AUTHOR = 'Franchise Research Desk · Jewellery Franchise India';

export const SEO_PAGES: SeoPageConfig[] = [
  {
    path: '/',
    navLabel: 'Home',
    breadcrumbLabel: 'Home',
    primaryKeyword: 'Kalyan Jewellers India Franchise Information',
    searchIntent: 'Navigational / Hub',
    title: 'Kalyan Jewellers India Franchise Information | Jewellery Franchise India',
    description:
      'Explore Kalyan Jewellers India franchise information, investment costs, eligibility criteria, showroom specs, and enquiry guidance on Jewellery Franchise India.',
    keywords: [
      'Kalyan Jewellers India Franchise Information',
      'Kalyan Jewellers Franchise',
      'Kalyan Jewellers Franchise Cost',
      'Kalyan Jewellers Dealership',
      'Kalyan Jewellers Franchise Requirements',
      'Kalyan Jewellers Franchise Application',
      'Kalyan Jewellers Franchise Enquiry',
      'Jewellery Franchise India',
    ],
    kicker: 'Jewellery Franchise India · Kalyan Jewellers India',
    h1: 'Kalyan Jewellers India Franchise Information',
    intro:
      'Explore Kalyan Jewellers franchise information, investment requirements, eligibility criteria, showroom specifications and enquiry guidance in India.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'WebPage',
    sections: [
      {
        heading: 'Kalyan Jewellers Franchise & Dealership Model Overview',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Kalyan Jewellers India Limited, headquartered in Thrissur, Kerala, traces its family business roots to 1908 and launched jewellery retail operations in 1993, reaching over 200 showrooms across India and the GCC as of March 31, 2026.',
          'Under the planned franchise and dealership framework focusing initially on non-southern regions and smaller cities, franchisees develop and operate showrooms according to company specifications under a 10-year Franchise Agreement. Jewellery Franchise India (jewelleryfranchiseindia.com) is an independent information portal and is not owned, operated, or officially authorized by Kalyan Jewellers India Limited.',
        ],
      },
      {
        heading: 'Kalyan Jewellers Franchise Cost & Tier 1 Investment Schedule',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'In the supplied Tier 1 franchise investment breakdown, the 6 itemized capital components total ₹7,35,70,000, while the supplied document states an approximate total of ₹7.5 Crore (a ₹14,30,000 variance shown transparently without alteration). Tier 2 and Tier 3 capital schedules remain marked To be confirmed.',
        ],
        table: {
          headers: ['Investment Component', 'Tier 1 Approx.', 'Tier 2 & Tier 3'],
          rows: [
            ['Administrative Fees (adjustable against inventory or interiors)', '₹5,90,000', 'To be confirmed'],
            ['License & Other Legal', '₹11,80,000', 'To be confirmed'],
            ['Security Money (separate, non-adjustable, refundable without interest per agreement)', '₹30,00,000', 'To be confirmed'],
            ['Interior & Infrastructure', '₹30,00,000', 'To be confirmed'],
            ['Startup Inventory', '₹6,50,00,000', 'To be confirmed'],
            ['Computer, Internet, Printer, Staff Dress & Misc.', '₹8,00,000', 'To be confirmed'],
            ['Sum of Listed Components', '₹7,35,70,000', 'To be confirmed'],
            ['Document-Stated Approximate Total', '₹7.5 Crore', 'To be confirmed'],
          ],
        },
        callout:
          'All figures are approximate reference estimates from supplied documentation. Tier 2 and Tier 3 capital amounts require direct written confirmation from the company.',
      },
      {
        heading: 'Showroom & Workshop Space Requirements',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Prospective properties should be free from government objections and ideally located in a main high-street market, shopping mall, or city centre with strong visibility and customer footfall.',
        ],
        table: {
          headers: ['Space Parameter', 'Tier 1', 'Tier 2'],
          rows: [
            ['Frontage', '25–30 Sq. ft.', '25–30 Sq. ft.'],
            ['Depth', '150 Sq. ft.', '70 Sq. ft.'],
            ['Showroom Area', '4,000–4,500 Sq. ft.', '1,500–2,000 Sq. ft.'],
            ['Total incl. Workshop (Printed)', '1,000–1,500 Sq. ft.', '500–700 Sq. ft.'],
          ],
        },
        callout:
          'Written Clarification Advisory: Because the printed "Total including Workshop" values in the supplied table are smaller than the "Showroom" area values, obtain written confirmation from Kalyan Jewellers before signing any commercial lease.',
      },
      {
        heading: 'Kalyan Jewellers Franchise Requirements & 8 Documents Checklist',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Applicants may apply as an Individual, Firm, Proprietorship, Company, or legally competent entity. Individual applicants must be Indian residents aged at least 22 years, hold a minimum Graduate qualification, maintain a CIBIL score between 700 and 900, and have no criminal history.',
        ],
        bullets: [
          '1. Identity Proof: Scanned copy of Aadhaar Card, Voter ID Card, or Driving Licence',
          '2. PAN Card of the applicant or business entity',
          '3. Proposed showroom land or commercial property documents',
          '4. Last educational qualification certificate (minimum Graduate proof)',
          '5. Applicant bank statement for a minimum of 3 months',
          '6. Income Tax Return (ITR) filings for the last 2 years',
          '7. One colour passport-size photograph',
          '8. 360-degree walkthrough video of the proposed showroom site',
        ],
      },
      {
        heading: 'Kalyan Jewellers Franchise Application & Preliminary Enquiry Guidance',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Use our Preliminary Franchise Application form or multilingual AI Enquiry Assistant (English, Hindi, and Hinglish) to organize your target tier, investment capacity, and showroom property readiness details. This portal collects zero application or registration fees and does not guarantee franchise approval or showroom allotment.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-investment-information',
        anchorText: 'Franchise Investment Breakdown',
        context: 'Review Tier 1 capital breakup (₹7,35,70,000 listed / ₹7.5 Cr stated) and Tier 2/3 status.',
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
    title: 'Kalyan Jewellers Franchise & Dealership Overview India',
    description:
      'Understand the Kalyan Jewellers franchise and dealership model, 10-year agreement term, non-southern expansion focus, and verification steps.',
    keywords: [
      'Kalyan Jewellers franchise information',
      'Kalyan Jewellers dealership',
      'jewellery franchise model India',
      'Kalyan Jewellers franchising',
    ],
    kicker: 'Model Architecture & Provenance · Guide 01',
    h1: 'Kalyan Jewellers Franchise & Dealership Overview',
    intro:
      'A structured breakdown of how the Kalyan Jewellers franchise and dealership framework operates in India, separating supplied Terms & Conditions clauses from independent verification reminders.',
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
          'Strategic franchise and dealership rollout targets non-southern markets and smaller cities.',
          'Showrooms are built and operated strictly to company design, merchandising, and billing standards.',
          'Franchise agreements run for a 10-year tenure with Marketing Fund participation and exclusivity clauses.',
          'All official franchise evaluations and final approvals are handled directly by Kalyan Jewellers India Limited.',
        ],
      },
      {
        heading: 'How the Franchise Dealership Model Operates',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Prospective investors often search for a Kalyan Jewellers dealership or showroom franchise. Under the supplied framework, the franchisee develops the showroom property, funds startup inventory and interiors, and operates strictly in line with corporate guidelines.',
          'Sub-franchising and operating competing jewellery brands are restricted under the agreement.',
        ],
      },
      {
        heading: 'Anti-Fraud Verification Advisory',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Kalyan Jewellers publishes a Fraud Alert advising prospective applicants never to pay personal bank accounts or rely on unverified agents promising instant franchise allotment.',
        ],
        callout:
          'Verify all official communications and written documentation directly with Kalyan Jewellers India Limited before making any financial or real estate commitment.',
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
    title: 'Kalyan Jewellers Franchise Investment: Tier 1, Tier 2 & Tier 3',
    description:
      'Tier 1 franchise investment breakdown (₹7,35,70,000 components vs ₹7.5 Cr stated), Tier 2/3 status, adjustable fees, and security deposit rules.',
    keywords: [
      'Kalyan Jewellers franchise investment',
      'Kalyan Jewellers franchise cost',
      'jewellery franchise investment India',
      'Kalyan Jewellers Tier 1 Tier 2 cost',
    ],
    kicker: 'Capital Schedule & Fee Rules · Guide 02',
    h1: 'Franchise Investment Schedule: Tier 1, Tier 2 & Tier 3',
    intro:
      'Examine each capital component printed in the supplied Tier 1 schedule—preserving both the ₹7,35,70,000 listed component sum and the ₹7.5 Crore stated total—alongside Administrative Fees and Security Money rules.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'Article',
    sections: [
      {
        heading: 'Tier 1, Tier 2 & Tier 3 Capital Comparison',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'For Tier 1 markets, the 6 listed investment components add up to ₹7,35,70,000, while the supplied document states an approximate total of ₹7.5 Crore (a ₹14,30,000 variance). Both totals are shown verbatim without alteration.',
          'Verified investment schedules for Tier 2 and Tier 3 cities are currently To be confirmed directly by the company.',
        ],
        table: {
          headers: ['Expense Head', 'Tier 1 Approx.', 'Tier 2 & Tier 3'],
          rows: [
            ['Administrative Fees', '₹5,90,000', 'To be confirmed'],
            ['License & Other Legal', '₹11,80,000', 'To be confirmed'],
            ['Security Money', '₹30,00,000', 'To be confirmed'],
            ['Interior & Infrastructure', '₹30,00,000', 'To be confirmed'],
            ['Startup Inventory', '₹6,50,00,000', 'To be confirmed'],
            ['Computer, Internet, Printer, Staff Dress & Misc.', '₹8,00,000', 'To be confirmed'],
            ['Sum of Listed Components', '₹7,35,70,000', 'To be confirmed'],
            ['Document-Stated Approximate Total', '₹7.5 Crore', 'To be confirmed'],
          ],
        },
        callout:
          'Administrative Fees (₹5,90,000) are described as adjustable against inventory ordering or interior infrastructure development. Security Money (₹30,00,000) is separate, non-adjustable, and refundable without interest at term end or exit subject to written agreement conditions.',
      },
      {
        heading: 'Key Capital Planning Notes for Applicants',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Startup inventory (₹6,50,00,000) accounts for nearly 88% of the listed Tier 1 capital outlay, while combined showroom interiors, IT setup, legal fees, administrative fees, and security deposit make up the remaining ₹85,70,000.',
          'Actual capital deployment depends on city tier, commercial real estate format, and final written terms issued by Kalyan Jewellers India Limited.',
        ],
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
          'In the verified Tier 1 schedule, startup inventory accounts for ₹6,50,00,000 out of the ₹7,35,70,000 listed component sum (₹7.5 Crore document-stated total). Tier 2 and Tier 3 capital breakups are To be confirmed directly by the company.',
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
      {
        heading: 'Separating Fixed Setup Outflows from Working Capital',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'When evaluating Kalyan Jewellers franchise cost for your city, prospective dealers should budget separately for one-time showroom setup/deposits, initial gold and diamond inventory allocation, and 6–12 months of working capital reserve covering payroll, security, utilities, and commercial rent.',
        ],
        bullets: [
          'One-time / refundable / adjustable items: Administrative Fees (₹5,90,000), License & Legal (₹11,80,000), Security Money (₹30,00,000), Interiors (₹30,00,000), and IT/Staff setup (₹8,00,000) in Tier 1.',
          'Inventory outlay: ₹6,50,00,000 Tier 1 startup stock estimate (Tier 2 and Tier 3 amounts remain To be confirmed).',
          'Ongoing contractual obligations: 5% royalty assumption and Marketing Fund contribution governed by the signed Franchise Agreement.',
        ],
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
      'Kalyan Jewellers franchise requirements',
      'Kalyan Jewellers dealership eligibility',
      'jewellery franchise CIBIL score',
    ],
    kicker: 'Applicant Qualification Rules · Guide 04',
    h1: 'Kalyan Jewellers Franchise Requirements & Eligibility Criteria',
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
      {
        heading: 'Readiness Assessment Before Submitting a Franchise Enquiry',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Before initiating a formal Kalyan Jewellers franchise application, ensure your entity structure, liquid capital readiness, and CIBIL profile match the baseline guidelines above.',
        ],
        bullets: [
          'Confirm clear commercial property availability or ownership/lease pipeline in your target city.',
          'Keep 2 years of ITR filings and at least 3 months of recent bank statements ready for financial verification.',
          'Ensure all partners or directors in a firm/company meet integrity and clean-record expectations.',
        ],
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
        context: 'Follow the step-by-step readiness and submission verification workflow.',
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
      {
        heading: 'Why Actual Showroom Returns Differ from Illustrative Benchmarks',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'The ₹13,10,000 (8.73%) monthly net profit illustration assumes steady ₹5,00,000 daily gross turnover and 76% cost of materials. In real retail operations, profitability depends heavily on local gold/diamond sales mix, commercial lease rent, showroom payroll, and Marketing Fund contributions.',
        ],
        bullets: [
          'High-footfall main market or mall leases can significantly change fixed monthly rent.',
          'Diamond and studded jewellery typically carries different margin dynamics than plain gold bullion/jewellery.',
          'Never rely on illustrative examples as assured returns or bank loan guarantees.',
        ],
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
      {
        heading: 'Telephone Monitoring, Customer Data & Site Visit Preconditions',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Dedicated showroom phone lines and local numbers are approved case-by-case with vendor clearance, and customer calls may be recorded, monitored, and archived with appropriate caller notice.',
          'Before the company schedules a physical showroom inspection, applicants must ensure Registration, No Objection Certificate (NOC), and applicable local licenses are in order.',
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
      {
        heading: 'Pre-Launch Showroom Setup vs. Ongoing Store Enablement',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Support is structured across two phases: initial architectural and interior compliance before opening day, followed by ongoing staff product knowledge, customer-service standards, and regional marketing coordination.',
          'All training schedules, launch timelines, and Marketing Fund guidelines remain strictly subject to the executed 10-year Franchise Agreement.',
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
      'Step-by-step guide to preparing documents, checking eligibility, avoiding franchise scams, and verifying franchise procedures in India.',
    keywords: [
      'Kalyan Jewellers franchise application',
      'apply Kalyan Jewellers franchise',
      'Kalyan Jewellers dealership application',
      'jewellery franchise application process',
    ],
    kicker: 'Step-by-Step Verification · Guide 10',
    h1: 'Kalyan Jewellers Franchise Application Guide: Step-by-Step',
    intro:
      'Follow a disciplined checklist from readiness verification to final corporate submission while protecting yourself against unauthorized intermediaries.',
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
          'Step 1: Confirm capital capacity against Tier 1 (₹7,35,70,000 components / ₹7.5 Cr stated) or note To be confirmed status for Tier 2/3.',
          'Step 2: Verify baseline eligibility (age 22+, Graduate, Indian resident, CIBIL 700–900).',
          'Step 3: Compile all 8 scanned documents plus a 360-degree site video.',
          'Step 4: Confirm Registration, NOC, and License readiness for site visit scheduling.',
          'Step 5: Verify territory availability and submit directly through Kalyan Jewellers India Limited’s verified corporate channels.',
        ],
      },
      {
        heading: 'Common Franchise Application Mistakes to Avoid',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Avoid signing long-term commercial leases or paying brokers before obtaining written confirmation from Kalyan Jewellers India Limited.',
        ],
        bullets: [
          'Do not pay any registration fee or booking amount into personal bank accounts.',
          'Do not skip checking the printed Showroom vs. Workshop square-footage clarification.',
          'Ensure scanned ITRs (2 years) and bank statements (3+ months) are crisp and legible.',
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
      {
        heading: 'Preferred Commercial Catchment & Real Estate Readiness',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'High-visibility retail jewellery corridors with easy customer access, clear legal title, and compliance with municipal commercial zoning rules improve site evaluation readiness.',
          'Applicants preparing a property proposal for Tier 1 or Tier 2 markets should capture a clear 360-degree walkthrough video showing street frontage, neighbouring retail brands, and internal layout depth.',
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
          'For Tier 1, the 6 listed components total ₹7,35,70,000 (₹6.50 Crore startup inventory, ₹30,00,000 security money, ₹30,00,000 interior & infrastructure, ₹11,80,000 license/legal, ₹8,00,000 misc., ₹5,90,000 admin fees), while the supplied document states ₹7.5 Crore approximately. Tier 2 and Tier 3 investment figures are To be confirmed until verified.',
        sourceNote: 'Supplied Terms & Conditions Investment Table',
      },
      {
        question: 'Is the franchise Security Money refundable or adjustable?',
        answer:
          'In Tier 1, Security Money (₹30,00,000) is separate, non-adjustable against other expenses, and described as refundable without interest at the end of the agreement term or exit, subject to signed agreement conditions. Tier 2 and Tier 3 amounts are To be confirmed.',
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
        question: 'How is an official Kalyan Jewellers franchise application evaluated?',
        answer:
          'All official franchise evaluations, territory approvals, and agreements are handled directly by Kalyan Jewellers India Limited through their verified corporate channels. Never transfer funds to unverified intermediaries or personal bank accounts.',
        sourceNote: 'Independent Verification & Anti-Fraud Advisory',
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
    title: 'Preliminary Franchise Enquiry Form | Jewellery Franchise India',
    description:
      'Submit your preliminary jewellery franchise readiness enquiry with city, investment tier, and supporting document upload on Jewellery Franchise India.',
    keywords: [
      'Kalyan Jewellers franchise enquiry',
      'Kalyan Jewellers franchise enquiry form',
      'Kalyan Jewellers dealership enquiry',
      'jewellery franchise contact India',
    ],
    kicker: 'Enquiry Submission & Readiness · Guide 13',
    h1: 'Kalyan Jewellers Franchise Enquiry & Readiness Form',
    intro:
      'Prepare and log your preliminary Kalyan Jewellers franchise enquiry and commercial property readiness details below on Jewellery Franchise India.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'ContactPage',
    sections: [
      {
        heading: 'What to Prepare for Your Preliminary Franchise Enquiry',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Completing the Preliminary Franchise Application form assigns a unique Reference ID (format KJ-YYYY-XXXXXX) and lets you optionally upload scanned readiness documents into encrypted private storage.',
        ],
        bullets: [
          'Applicant Contact & Market Details: Full Name, 10-digit Indian Mobile Number, Email Address, Preferred City, and State.',
          'Capital Profile: Preferred Market Tier (Tier 1, Tier 2, or Tier 3) and approximate Investment Capacity.',
          'Showroom Property Profile: Commercial property status (Owned, Leased, or Identifying), available showroom area in Sq. Ft., property location, and workshop availability.',
          'Optional Supporting Files: Up to 10 PDF, JPEG, PNG, or MP4 files (10 MB max per file) from the 8-document readiness checklist.',
        ],
      },
      {
        heading: 'Independent Portal & Corporate Verification Notice',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'This portal is an independent informational tool for organizing preliminary readiness details. Final evaluations and franchise agreements are handled exclusively by Kalyan Jewellers India Limited.',
        ],
        bullets: [
          'Corporate Name: Kalyan Jewellers India Limited',
          'Corporate Headquarters: Thrissur, Kerala, India',
          'Anti-Fraud Advisory: Never remit fees to intermediaries or personal accounts claiming instant allotment.',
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
  {
    path: '/privacy-policy',
    navLabel: 'Privacy Policy',
    breadcrumbLabel: 'Privacy Policy',
    primaryKeyword: 'Franchise Portal Privacy Policy',
    searchIntent: 'Informational',
    title: 'Privacy Policy | Jewellery Franchise India',
    description:
      'Read how Jewellery Franchise India collects, protects in Supabase, retains, and respects your enquiry and property data.',
    keywords: [
      'jewellery franchise portal privacy policy',
      'Supabase data protection enquiry form',
      'applicant data retention India',
    ],
    kicker: 'Data Protection & Governance · Policy 01',
    h1: 'Privacy Policy',
    intro:
      'This Privacy Policy explains what applicant and showroom property information is collected by Jewellery Franchise India (jewelleryfranchiseindia.com), how it is secured in Supabase, how long it is retained, and how you can exercise data correction or deletion rights.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'WebPage',
    category: 'legal',
    sections: [
      {
        heading: '1. Information We Collect',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'When you voluntarily complete the Preliminary Franchise Application form on this portal, we collect only the information necessary to organize your readiness profile:',
        ],
        bullets: [
          'Applicant Contact Details: Full Name, 10-digit Mobile Number, and Email Address.',
          'Market & Capital Profile: Preferred City, State, Preferred Tier (Tier 1, Tier 2, or Tier 3), and approximate Investment Capacity.',
          'Commercial Property & Showroom Details: Commercial property availability status (owned, leased, or identifying), available showroom area in Sq. Ft., proposed property location, workshop availability status, and any optional frontage or readiness notes.',
          'Optional Supporting Documents: Scanned readiness files (such as ID proof, PAN, property documents, bank statements, ITRs, or 360-degree site walkthrough videos) only if you choose to upload them into private storage after obtaining an Enquiry Reference ID.',
        ],
      },
      {
        heading: '2. Purpose of Collecting Enquiry Information',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Submitted information is collected strictly to record your preliminary franchise enquiry, assign a unique Reference ID (KJ-YYYY-XXXXXX), prevent duplicate submissions, enable internal administrative readiness review on this portal, and—if you use the AI Enquiry Assistant—avoid asking repeatedly for details you have already supplied.',
        ],
      },
      {
        heading: '3. No Sale or Commercial Sharing of Personal Data',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'We never sell, rent, lease, broker, or trade applicant personal data, mobile numbers, email addresses, financial capacity notes, or commercial property records to third-party lead aggregators, brokers, or advertisers.',
        ],
        callout:
          'Applicant enquiry records are strictly private and are never displayed publicly on any webpage or directory.',
      },
      {
        heading: '4. Supabase Data Storage & Security Practices',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'All preliminary enquiry submissions and optional document uploads are stored in our dedicated Supabase infrastructure using layered technical safeguards:',
        ],
        bullets: [
          'HTTPS / TLS Encryption: All data transmitted between your browser and Vercel/Supabase servers is encrypted in transit.',
          'Server-Side Validation & Duplicate Protection: Submissions pass through Supabase Edge Functions (submit-enquiry) that sanitize inputs, validate mobile/email formats, enforce rate limiting, and check duplicate submission keys before database insertion.',
          'Row Level Security (RLS): Public anonymous users cannot read, list, update, or delete stored enquiries. Database credentials and service-role keys remain strictly server-side and are never exposed in browser code.',
          'Private Document Storage: Optional supporting files are stored in a non-public Supabase Storage bucket accessed only via short-lived signed upload/download tokens.',
        ],
      },
      {
        heading: '5. Data Access, Retention & Deletion Schedule',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Access to stored enquiries is restricted strictly to allowlisted portal administrators authenticated via Supabase Auth. Each enquiry record carries an automated 24-month retention window from the date of submission unless deleted earlier at your request or during administrative retention purges.',
        ],
      },
      {
        heading: '6. Applicant Consent & Withdrawal',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Submission of the enquiry form is completely voluntary and requires checking the mandatory privacy consent box prior to submission. Checking consent confirms you permit storage of your enquiry details for preliminary review only.',
          'You may withdraw consent at any time by requesting complete deletion of your enquiry and uploaded documents.',
        ],
      },
      {
        heading: '7. Data Correction & Deletion Procedure',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'To request access, correction of inaccurate details, or permanent erasure of your stored enquiry record and uploaded documents:',
        ],
        bullets: [
          'Step 1: Prepare your Portal Reference ID (format KJ-YYYY-XXXXXX), Full Name, and the exact Mobile Number and Email Address used at submission for identity verification.',
          'Step 2: Submit your correction or erasure request via the portal grievance contact listed on our Contact & Grievance Information page once published by the portal operator.',
          'Step 3: Upon verification, administrators can permanently erase your database row and purge any associated files from private Supabase Storage.',
        ],
      },
      {
        heading: '8. Cookies & Website Analytics',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'This portal avoids third-party advertising trackers. Any event analytics (such as navigation or form funnel events) operate strictly on an opt-in basis controlled by your browser analytics consent preference ("Allow Analytics" vs. "Essential Only").',
          'Browser localStorage is used strictly for essential UX preferences: remembering whether you dismissed the first-visit welcome popup, storing your analytics consent selection, preserving your non-sensitive confirmation summary card locally, and retaining your current chat session.',
        ],
      },
      {
        heading: '9. Privacy Contact Details (Confirmation Status)',
        provenance: 'Unverified / Unavailable',
        paragraphs: [
          'Dedicated portal Privacy / Grievance Officer contact email, telephone helpline, and registered business postal address are currently To be confirmed and will be published on the Contact & Grievance Information page once formally confirmed by the independent portal operator.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/terms-and-conditions',
        anchorText: 'Terms & Conditions',
        context: 'Review preliminary enquiry terms, approximate capital disclosures, and payment warnings.',
      },
      {
        path: '/contact-and-grievance',
        anchorText: 'Contact & Grievance Information',
        context: 'Check privacy request steps and independent portal operator confirmation status.',
      },
      {
        path: '/contact-enquiry',
        anchorText: 'Preliminary Enquiry Form',
        context: 'Return to the franchise readiness submission form.',
      },
    ],
  },
  {
    path: '/terms-and-conditions',
    navLabel: 'Terms & Conditions',
    breadcrumbLabel: 'Terms & Conditions',
    primaryKeyword: 'Franchise Portal Terms and Conditions',
    searchIntent: 'Informational',
    title: 'Terms & Conditions | Jewellery Franchise India',
    description:
      'Review portal terms: enquiry submissions do not guarantee approval, investment figures are approximate, and no payments are collected online.',
    keywords: [
      'franchise portal terms and conditions',
      'preliminary enquiry terms India',
      'approximate jewellery franchise investment',
    ],
    kicker: 'Usage Terms & Disclosures · Policy 02',
    h1: 'Terms & Conditions',
    intro:
      'By accessing or submitting a preliminary enquiry through Jewellery Franchise India (jewelleryfranchiseindia.com), you agree to the usage terms and commercial disclosures set out below.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'WebPage',
    category: 'legal',
    sections: [
      {
        heading: '1. Preliminary Enquiry Only — No Guarantee of Approval',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Submitting an application or enquiry through this portal records your preliminary contact, capital readiness, and commercial property profile solely for informational review. Submission does not guarantee franchise approval, territory reservation, site inspection, showroom allotment, or any commercial relationship with Kalyan Jewellers India Limited.',
        ],
      },
      {
        heading: '2. Approximate Investment Figures & Discrepancy Transparency',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'All Tier 1 capital figures shown on this portal (including the ₹7,35,70,000 sum of listed components and the ₹7.5 Crore document-stated approximate total) are reference estimates compiled from supplied Terms & Conditions material and may vary by city, real estate dimensions, and market conditions.',
          'Tier 2 and Tier 3 capital investment amounts are marked "To be confirmed" and will not be invented or estimated prior to verified confirmation.',
        ],
      },
      {
        heading: '3. Written Confirmation Required for Final Commercial Terms',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Showroom dimensions (including the printed inconsistency between Showroom Area and Total including Workshop), Administrative Fees adjustability (₹5,90,000), Security Money terms (₹30,00,000 in Tier 1), lease criteria, and all operational obligations become binding only upon execution of an official written Franchise Agreement directly with Kalyan Jewellers India Limited.',
        ],
      },
      {
        heading: '4. Strict Prohibition on Unverified Payments',
        provenance: 'Officially Published Reference',
        paragraphs: [
          'This portal does not charge, invoice, or collect any registration fees, application charges, processing deposits, or security money.',
          'Prospective applicants must NEVER transfer money to any personal bank account, intermediary, or unverified website without verified official written documentation issued directly by Kalyan Jewellers India Limited.',
        ],
        callout:
          'Never sign a commercial property lease or remit funds solely on the basis of preliminary portal figures.',
      },
      {
        heading: '5. No Guarantee of Sales, Returns, or Profitability',
        provenance: 'Illustrative Estimate Only',
        paragraphs: [
          'Any operational figures mentioned on this portal (such as illustrative daily/monthly sales assumptions, 5% royalty, 76% materials cost, or illustrative net margin examples) are strictly hypothetical educational assumptions. Jewellery retail turnover and net profit vary widely by city, catchment footfall, gold prices, inventory mix, rent, and payroll, and are never guaranteed.',
        ],
      },
      {
        heading: '6. Portal Operator Entity & Governing Details',
        provenance: 'Unverified / Unavailable',
        paragraphs: [
          'The independent portal operator’s legal entity name, corporate registration number, registered business address, and operator contact phone/email are currently To be confirmed until formally published. Disputes arising out of an official Franchise Agreement with Kalyan Jewellers India Limited are governed under Thrissur, Kerala arbitration jurisdiction as stated in supplied documentation, subject to the final executed agreement.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/disclaimer',
        anchorText: 'Disclaimer',
        context: 'Review non-affiliation and independent verification disclosures.',
      },
      {
        path: '/refund-and-cancellation-policy',
        anchorText: 'Refund & Cancellation Policy',
        context: 'Understand zero portal fee collection and enquiry withdrawal rights.',
      },
      {
        path: '/privacy-policy',
        anchorText: 'Privacy Policy',
        context: 'Inspect Supabase storage, security, retention, and consent terms.',
      },
    ],
  },
  {
    path: '/disclaimer',
    navLabel: 'Disclaimer',
    breadcrumbLabel: 'Disclaimer',
    primaryKeyword: 'Independent Franchise Portal Disclaimer',
    searchIntent: 'Informational',
    title: 'Independent Portal Disclaimer | Jewellery Franchise India',
    description:
      'Clarification of independent operation, zero affiliation or endorsement by Kalyan Jewellers India Limited, and verification guidance.',
    keywords: [
      'Kalyan Jewellers franchise portal disclaimer',
      'independent franchise resource India',
      'franchise verification guidance',
    ],
    kicker: 'Independence & Accuracy Notice · Policy 03',
    h1: 'Disclaimer',
    intro:
      'Please read this Disclaimer carefully regarding the independent operational status of this portal, brand non-affiliation, and accuracy verification requirements.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'WebPage',
    category: 'legal',
    sections: [
      {
        heading: '1. Independent Portal Status — Not Officially Authorized',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Jewellery Franchise India (https://www.jewelleryfranchiseindia.com/) is an independently operated educational information and preliminary enquiry preparation website.',
          'This portal is NOT operated by, affiliated with, endorsed by, sponsored by, partnered with, or officially authorized as an agent or franchise desk of Kalyan Jewellers India Limited.',
        ],
        callout:
          'No wording, badge, form receipt, or AI assistant reply on this website implies official partnership, endorsement, or franchise agency authority.',
      },
      {
        heading: '2. Official Company Policies & Verification Required',
        provenance: 'Officially Published Reference',
        paragraphs: [
          'We do not invent, modify, or replace official Kalyan Jewellers India Limited policies, eligibility standards, fee schedules, or regional vacancy maps. All official franchise evaluations, territory decisions, and contractual terms are governed exclusively by Kalyan Jewellers India Limited.',
          'Applicants should verify every commercial figure, eligibility requirement, and policy update directly with Kalyan Jewellers India Limited prior to making any financial or real estate commitment.',
        ],
      },
      {
        heading: '3. Accuracy of Supplied Documentation & Discrepancy Flags',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'Information on this website is compiled from supplied franchise reference material and clearly flags known gaps rather than altering them:',
        ],
        bullets: [
          'Tier 1 Capital Variance: Listed Tier 1 components total ₹7,35,70,000 while the supplied document states ₹7.5 Crore approximately.',
          'Unconfirmed Tiers: Tier 2 and Tier 3 capital schedules remain marked "To be confirmed" until verified details are available.',
          'Showroom vs. Workshop Space Conflict: Printed Total including Workshop figures (1,000–1,500 Sq. ft. in Tier 1; 500–700 Sq. ft. in Tier 2) are smaller than Showroom Area figures (4,000–4,500 Sq. ft. and 1,500–2,000 Sq. ft.) and require written company clarification.',
          'Operator Legal Particulars: Legal entity details and direct support contact details for the independent portal operator are marked "To be confirmed" until formally published.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/terms-and-conditions',
        anchorText: 'Terms & Conditions',
        context: 'See full portal terms and non-guarantee disclosures.',
      },
      {
        path: '/contact-and-grievance',
        anchorText: 'Contact & Grievance Information',
        context: 'View privacy request instructions and portal operator confirmation status.',
      },
      {
        path: '/privacy-policy',
        anchorText: 'Privacy Policy',
        context: 'See how submitted readiness information is protected.',
      },
    ],
  },
  {
    path: '/refund-and-cancellation-policy',
    navLabel: 'Refund & Cancellation Policy',
    breadcrumbLabel: 'Refund & Cancellation Policy',
    primaryKeyword: 'Franchise Portal Refund and Cancellation Policy',
    searchIntent: 'Informational',
    title: 'Refund & Cancellation Policy | Jewellery Franchise India',
    description:
      'Zero portal processing fees collected, enquiry withdrawal procedure, and reference notes on administrative fees and refundable security terms.',
    keywords: [
      'franchise enquiry cancellation policy',
      'security money refund rule jewellery franchise',
      'zero fee franchise portal',
    ],
    kicker: 'Fees, Deposits & Withdrawal · Policy 04',
    h1: 'Refund & Cancellation Policy',
    intro:
      'Clarification on fee collection on this independent portal, how to cancel or withdraw a preliminary enquiry, and reference notes regarding official franchise fee and security deposit terms.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'WebPage',
    category: 'legal',
    sections: [
      {
        heading: '1. Zero Fees or Payments Collected on This Portal',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'This portal does not charge any registration fees, application fees, consultation fees, or security deposits, and provides no online payment gateway. Because no money is collected or processed by this website, no portal payment refunds apply.',
        ],
        callout:
          'If anyone contacts you claiming to represent this website or Kalyan Jewellers demanding payment into an unverified or personal account, do not pay and verify directly with the company.',
      },
      {
        heading: '2. Cancelling or Withdrawing Your Preliminary Portal Enquiry',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'You may cancel or withdraw your preliminary portal enquiry at any time without penalty or cost. To withdraw an enquiry and remove your record and uploaded readiness documents from Supabase Storage, submit a deletion request quoting your Reference ID (KJ-YYYY-XXXXXX) through the instructions on our Contact & Grievance Information page.',
        ],
      },
      {
        heading: '3. Reference Notes on Official Franchise Fees & Security Deposit',
        provenance: 'Supplied Document Figures',
        paragraphs: [
          'If you later apply directly with Kalyan Jewellers India Limited under official company channels, the supplied Terms & Conditions reference material distinguishes between two types of charges (both strictly governed by the official executed Franchise Agreement):',
        ],
        bullets: [
          'Administrative Fees (Tier 1: ₹5,90,000; Tier 2 & Tier 3: To be confirmed): Described in the supplied material as adjustable against inventory ordering or interior infrastructure development.',
          'Security Money (Tier 1: ₹30,00,000; Tier 2 & Tier 3: To be confirmed): Described as separate, non-adjustable against other expenses, and refundable without interest at the end of the 10-year agreement term or if the dealer chooses not to continue, subject to applicable written agreement conditions.',
        ],
      },
      {
        heading: '4. Official Refund Timelines & Processing Rules (To Be Confirmed)',
        provenance: 'Unverified / Unavailable',
        paragraphs: [
          'Exact refund turnaround days, deduction rules, notice periods, and official cancellation workflows for executed franchise contracts are NOT specified in the supplied summary documentation and remain To be confirmed directly in the official written Franchise Agreement issued by Kalyan Jewellers India Limited.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/franchise-investment-information',
        anchorText: 'Investment & Deposit Breakdown',
        context: 'Review Tier 1 capital items and Tier 2/3 confirmation status.',
      },
      {
        path: '/contact-and-grievance',
        anchorText: 'Contact & Grievance Information',
        context: 'Follow enquiry withdrawal and record deletion procedures.',
      },
      {
        path: '/terms-and-conditions',
        anchorText: 'Terms & Conditions',
        context: 'Read full warnings regarding verified official documentation.',
      },
    ],
  },
  {
    path: '/contact-and-grievance',
    navLabel: 'Contact & Grievance',
    breadcrumbLabel: 'Contact & Grievance Information',
    primaryKeyword: 'Franchise Portal Contact and Grievance Information',
    searchIntent: 'Transactional / Enquiry',
    title: 'Contact & Grievance Info | Jewellery Franchise India',
    description:
      'Access data correction and deletion steps, portal grievance confirmation notices, and independent verification guidance.',
    keywords: [
      'franchise portal grievance officer',
      'data deletion request contact',
      'jewellery franchise grievance contact',
    ],
    kicker: 'Portal Grievance & Verification · Policy 05',
    h1: 'Contact & Grievance Information',
    intro:
      'Transparency directory detailing independent portal operator confirmation status and how to lodge privacy, correction, or enquiry withdrawal requests.',
    lastVerified: LAST_VERIFIED_DATE,
    author: EDITORIAL_AUTHOR,
    pageType: 'ContactPage',
    category: 'legal',
    sections: [
      {
        heading: '1. Independent Portal Operator & Grievance Officer Particulars',
        provenance: 'Unverified / Unavailable',
        paragraphs: [
          'In compliance with strict transparency rules, no unverified company addresses, telephone numbers, corporate registration IDs, or placeholder email addresses are published on this portal. The following portal operator particulars are pending confirmation by the website owner:',
        ],
        table: {
          headers: ['Portal Legal / Grievance Field', 'Current Publication Status'],
          rows: [
            ['Portal Brand & Domain', 'Jewellery Franchise India (jewelleryfranchiseindia.com)'],
            ['Portal Legal Entity Name', 'To be confirmed'],
            ['Registered Office / Postal Address', 'To be confirmed'],
            ['Designated Grievance & Privacy Officer', 'To be confirmed'],
            ['Dedicated Privacy / Grievance Email', 'To be confirmed'],
            ['Grievance Contact Telephone', 'To be confirmed'],
          ],
        },
        callout:
          'Once the portal operator confirms its designated Grievance Officer email and postal details, this table will be updated directly without modifying existing enquiry storage.',
      },
      {
        heading: '2. Privacy, Correction, Deletion & Grievance Procedure',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Applicants who have recorded a preliminary enquiry in Supabase may request data correction, enquiry cancellation, or permanent erasure of their record and supporting files:',
        ],
        bullets: [
          'Required Verification Details: Provide your Portal Reference ID (KJ-YYYY-XXXXXX), Full Name, and the Mobile Number + Email Address submitted on your form.',
          'Retention & Administrative Audit: Portal administrators authenticate via Supabase Auth + RLS allowlist inside /admin-enquiries to execute record updates or complete erasure (removing both PostgreSQL records and private Storage documents).',
          'Response Timeline: Formal response SLAs will align with published grievance desk details once confirmed (exact SLA To be confirmed).',
        ],
      },
      {
        heading: '3. Independent Portal & Corporate Verification Notice',
        provenance: 'Independent Editorial Guide',
        paragraphs: [
          'Jewellery Franchise India is not owned, operated, affiliated with, or officially authorized by Kalyan Jewellers India Limited. Any official franchise evaluation or contractual confirmation must be verified directly with Kalyan Jewellers India Limited.',
        ],
        bullets: [
          'Company Name: Kalyan Jewellers India Limited',
          'Corporate Headquarters City (per supplied reference): Thrissur, Kerala, India',
          'Anti-Fraud Reminder: Never remit registration fees or deposits to third-party agents or personal bank accounts.',
        ],
      },
    ],
    relatedLinks: [
      {
        path: '/privacy-policy',
        anchorText: 'Privacy Policy',
        context: 'Read full details on Supabase encryption, retention, and consent.',
      },
      {
        path: '/refund-and-cancellation-policy',
        anchorText: 'Refund & Cancellation Policy',
        context: 'Review enquiry withdrawal rights and zero portal fee notice.',
      },
      {
        path: '/contact-enquiry',
        anchorText: 'Preliminary Enquiry Form',
        context: 'Prepare and submit a new franchise readiness profile.',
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
  title: 'Page Not Found | Jewellery Franchise India',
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
  '/privacy': '/privacy-policy',
  '/terms': '/terms-and-conditions',
  '/refund-policy': '/refund-and-cancellation-policy',
  '/grievance': '/contact-and-grievance',
};

export function findSeoPage(pathname: string): SeoPageConfig | undefined {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return SEO_PAGES.find((p) => p.path === normalized);
}

export function buildStructuredDataJsonLd(page: SeoPageConfig, baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const pageUrl = `${cleanBase}${page.path === '/' ? '/' : page.path}`;
  const webPageType = page.pageType === 'FAQPage' ? 'WebPage' : page.pageType;

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Organization',
      '@id': `${cleanBase}/#organization`,
      name: PORTAL_BRAND_NAME,
      url: `${cleanBase}/`,
    },
    {
      '@type': 'WebSite',
      '@id': `${cleanBase}/#website`,
      url: `${cleanBase}/`,
      name: PORTAL_BRAND_NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': `${cleanBase}/#organization` },
    },
    {
      '@type': webPageType,
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': `${cleanBase}/#website` },
      dateModified: page.lastVerified,
      author: {
        '@type': 'Organization',
        '@id': `${cleanBase}/#organization`,
        name: page.author,
      },
    },
  ];

  if (page.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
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
      '@id': `${pageUrl}#faq`,
      url: pageUrl,
      isPartOf: { '@id': `${pageUrl}#webpage` },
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
