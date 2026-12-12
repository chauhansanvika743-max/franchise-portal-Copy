export interface CompanyFact {
  label: string;
  value: string;
  detail: string;
}

export interface InvestmentRow {
  label: string;
  amount: string;
  note?: string;
}

export interface InvestmentTierData {
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  subtitle: string;
  totalApproximate: string;
  calculatedComponentTotal?: string;
  discrepancyNotice?: string;
  feeSecurityNote: string;
  available: boolean;
  rows: InvestmentRow[];
}

export interface SpaceRequirement {
  tier: string;
  frontage: string;
  depth: string;
  showroom: string;
  totalIncludingWorkshop: string;
}

export interface EligibilityRequirement {
  id: string;
  title: string;
  detail: string;
}

export interface RequiredDocumentItem {
  id: string;
  title: string;
  detail: string;
}

export interface GovernanceTermGroup {
  title: string;
  points: string[];
}

export interface QuickQuestionItem {
  label: string;
  prompt: string;
}

export const COMPANY_FACTS: CompanyFact[] = [
  {
    label: 'Family Business Legacy',
    value: '1908',
    detail: 'Business family heritage dating back over a century before 1993 retail launch.',
  },
  {
    label: 'Jewellery Retail Launch',
    value: '1993',
    detail: 'Founded in Thrissur, Kerala; gold, diamond, and precious stones retail.',
  },
  {
    label: 'Showroom Footprint',
    value: '200+',
    detail: 'Showrooms across India and GCC as of March 31, 2026 (supplied data).',
  },
  {
    label: 'Agreement Term',
    value: '10 Years',
    detail: 'Standard franchise agreement tenure governed by official written contract.',
  },
];

export const FEE_AND_SECURITY_DISTINCTION =
  'Administrative Fees (₹5,90,000) are described as adjustable against inventory ordering or interior infrastructure development. Security Money (₹30,00,000 in Tier 1) is separate, non-adjustable against other expenses, and described as refundable without interest at the end of the agreement term or exit, subject to applicable written agreement conditions.';

export const SPACE_INCONSISTENCY_ADVISORY =
  'Notice on printed showroom vs. workshop totals: In the supplied specifications, "Total including Workshop" (1,000–1,500 Sq. ft. for Tier 1; 500–700 Sq. ft. for Tier 2) is smaller than the printed "Showroom" area (4,000–4,500 Sq. ft. for Tier 1; 1,500–2,000 Sq. ft. for Tier 2). Both sets of printed figures are preserved as supplied; please obtain written clarification from Kalyan Jewellers before selecting, leasing, or purchasing any property.';

export const INVESTMENT_DATA: Record<'Tier 1' | 'Tier 2' | 'Tier 3', InvestmentTierData> = {
  'Tier 1': {
    tier: 'Tier 1',
    subtitle: 'Metropolitan & larger high-footfall markets (supplied approximate investment schedule)',
    totalApproximate: '₹7.5 Crore',
    calculatedComponentTotal: '₹7,35,70,000',
    discrepancyNotice:
      'Calculation Discrepancy Notice: The 6 listed Tier 1 components sum to ₹7,35,70,000 (₹7.357 Crore), whereas the supplied document states an approximate total of ₹7.5 Crore (a ₹14,30,000 variance). Both figures are shown transparently without silent modification; verify final capital outlay in writing with Kalyan Jewellers.',
    feeSecurityNote: FEE_AND_SECURITY_DISTINCTION,
    available: true,
    rows: [
      {
        label: 'Administrative Fees',
        amount: '₹5,90,000',
        note: 'Adjustable against inventory ordering or interior infrastructure development.',
      },
      {
        label: 'License & Other Legal',
        amount: '₹11,80,000',
      },
      {
        label: 'Security Money',
        amount: '₹30,00,000',
        note: 'Separate, non-adjustable, and refundable without interest at term end or exit subject to written agreement conditions.',
      },
      {
        label: 'Interior & Infrastructure',
        amount: '₹30,00,000',
      },
      {
        label: 'Startup Inventory',
        amount: '₹6,50,00,000',
      },
      {
        label: 'Computer, Internet, Printer, Staff Dress & Misc.',
        amount: '₹8,00,000',
      },
    ],
  },
  'Tier 2': {
    tier: 'Tier 2',
    subtitle: 'Growing regional & urban centres — verified capital breakdown pending confirmation',
    totalApproximate: 'To be confirmed',
    feeSecurityNote:
      'Tier 2 itemized capital figures, Administrative Fees, and Security Money will be displayed only after verified figures are published or confirmed directly by the company.',
    available: false,
    rows: [],
  },
  'Tier 3': {
    tier: 'Tier 3',
    subtitle: 'Smaller towns & emerging markets — verified capital breakdown pending confirmation',
    totalApproximate: 'To be confirmed',
    feeSecurityNote:
      'Tier 3 investment requirements are not confirmed in the supplied schedule and remain To be confirmed directly by the company.',
    available: false,
    rows: [],
  },
};

export const SPACE_REQUIREMENTS: SpaceRequirement[] = [
  {
    tier: 'Tier 1',
    frontage: '25–30 Sq. ft.',
    depth: '150 Sq. ft.',
    showroom: '4,000–4,500 Sq. ft.',
    totalIncludingWorkshop: '1,000–1,500 Sq. ft.',
  },
  {
    tier: 'Tier 2',
    frontage: '25–30 Sq. ft.',
    depth: '70 Sq. ft.',
    showroom: '1,500–2,000 Sq. ft.',
    totalIncludingWorkshop: '500–700 Sq. ft.',
  },
];

export const ELIGIBILITY_REQUIREMENTS: EligibilityRequirement[] = [
  {
    id: 'entity',
    title: 'Legal Competence & Structure',
    detail: 'Individual, Firm, Proprietorship, Company, or other legally competent entity.',
  },
  {
    id: 'residency',
    title: 'Residency & Nationality',
    detail: 'An individual applicant must be an Indian resident and fulfill applicable nationality requirements.',
  },
  {
    id: 'age',
    title: 'Minimum Age',
    detail: 'Minimum 22 years of age for an individual applicant.',
  },
  {
    id: 'education',
    title: 'Educational Qualification',
    detail: 'Minimum qualification of Graduate.',
  },
  {
    id: 'cibil',
    title: 'Financial Stability & CIBIL',
    detail: 'Sound financial stability with a CIBIL score between 700 and 900.',
  },
  {
    id: 'character',
    title: 'Character & Retail Interest',
    detail: 'Good character with no criminal history, plus genuine interest in jewellery retail, sales, and customer service. Final eligibility rests with the franchisor.',
  },
];

export const REQUIRED_DOCUMENTS: RequiredDocumentItem[] = [
  {
    id: 'id_proof',
    title: 'Identity Proof',
    detail: 'Clear scanned copy of Aadhaar Card OR Voter ID Card OR Driving Licence.',
  },
  {
    id: 'pan',
    title: 'PAN Card',
    detail: 'Scanned copy of applicant or entity Permanent Account Number card.',
  },
  {
    id: 'land_docs',
    title: 'Proposed Showroom Land Documents',
    detail: 'Ownership deed, lease record, or commercial property documentation for the proposed site.',
  },
  {
    id: 'education_cert',
    title: 'Last Educational Qualification Certificate',
    detail: 'Proof of minimum Graduate qualification as required for individual applicants.',
  },
  {
    id: 'bank_statement',
    title: "Applicant's Bank Statement",
    detail: 'Minimum 3 months recent bank account statement demonstrating financial standing.',
  },
  {
    id: 'itr',
    title: 'Income Tax Return (ITR)',
    detail: 'Income Tax Return filings for the last 2 years.',
  },
  {
    id: 'photo',
    title: 'Passport-Size Photograph',
    detail: 'One clear colour passport-size photograph of the applicant.',
  },
  {
    id: 'site_video',
    title: '360-Degree Site Video',
    detail: '360-degree walkthrough video of the proposed showroom location and frontage.',
  },
];

export const SUPPORT_ITEMS: string[] = [
  'Showroom drawings, layout and interior design guidance',
  'Showroom development assistance to company specifications',
  'Structured training programmes for showroom staff',
  'Product knowledge and customer-service training',
  'Standardized jewellery retail sales process guidance',
  'Business development insights and operational strategies',
  'Regional advertising and brand marketing support',
];

export const ILLUSTRATIVE_RETURNS: Array<{ label: string; value: string }> = [
  { label: 'Daily Sales Assumption', value: '₹5,00,000' },
  { label: 'Monthly Gross Sales Assumption', value: '₹1,50,00,000' },
  { label: 'Materials Cost Assumption', value: '76%' },
  { label: 'Royalty Fees', value: '5%' },
  { label: 'Illustrative Monthly Net Profit', value: '₹13,10,000 (8.73%)' },
];

export const OPERATING_EXPENSE_HEADS: string[] = [
  'Store Manager salary',
  'Deputy Manager salaries',
  'Cashier salaries',
  'Salesperson salaries',
  'Kitchen staff expenses',
  'Security guards',
  'Sweepers & housekeeping',
  'Showroom rent',
  'Software, maintenance & misc.',
];

export const GOVERNANCE_TERMS: GovernanceTermGroup[] = [
  {
    title: 'Franchise Tenure, Marketing & Exclusivity',
    points: [
      'Franchise Agreement term is 10 years, granting licensed access to trademarks, operational systems, and manuals.',
      'Franchisees are required to contribute to the Marketing Fund as specified in the agreement.',
      'Operating competing jewellery brands is restricted, and sub-franchising is not permitted.',
    ],
  },
  {
    title: 'Location Approval & Site Visit Sequence',
    points: [
      'Proposed property must have no government objections or restrictions, preferably in a main market, shopping mall, or city centre with strong visibility and footfall.',
      'The company team schedules a site visit only after required documents—including Registration, NOC (No Objection Certificate), and License—are completed and in order.',
    ],
  },
  {
    title: 'Jewellery Listing, Privacy & Telephone Terms',
    points: [
      'Franchisees must legally own posted jewellery (consignment posting prohibited), disclose any known defects or warranty terms, and remove sold listings within 48 hours.',
      'Customer request information is controlled by the company and must not be shared with third parties without authorization.',
      'Local or dedicated telephone numbers are reviewed case-by-case with vendor approval; calls may be monitored, recorded, transcribed, and archived.',
    ],
  },
  {
    title: 'Amendments & Arbitration Jurisdiction',
    points: [
      'The company reserves the right to amend standard terms (with a 30-day notice period for relevant amendments).',
      'Disputes are governed under binding arbitration in Thrissur, Kerala, subject to the final signed Franchise Agreement.',
    ],
  },
];

export const QUICK_QUESTIONS: Record<'English' | 'Hindi' | 'Hinglish', QuickQuestionItem[]> = {
  English: [
    {
      label: 'Tier 1 Capital & Discrepancy',
      prompt: 'What is the Tier 1 investment breakup (₹7,35,70,000 vs ₹7.5 Crore) and fee vs security money rule?',
    },
    {
      label: 'Eligibility Criteria',
      prompt: 'What are the eligibility requirements including age, education, and CIBIL score?',
    },
    {
      label: '8 Required Documents',
      prompt: 'List the exact documents required to submit a franchise enquiry.',
    },
    {
      label: 'Showroom Space',
      prompt: 'What are the Tier 1 and Tier 2 showroom space requirements and what should I verify?',
    },
  ],
  Hindi: [
    {
      label: 'टियर 1 निवेश विवरण',
      prompt: 'टियर 1 शहरों के लिए निवेश विवरण (₹7,35,70,000 बनाम ₹7.5 करोड़) और एडमिन/सिक्योरिटी शुल्क नियम क्या हैं?',
    },
    {
      label: 'पात्रता मानदंड',
      prompt: 'फ्रेंचाइजी के लिए आयु, शिक्षा और CIBIL स्कोर सहित पात्रता मानदंड क्या हैं?',
    },
    {
      label: 'आवश्यक दस्तावेज़',
      prompt: 'फ्रेंचाइजी पूछताछ के लिए कौन-कौन से दस्तावेज़ आवश्यक हैं?',
    },
    {
      label: 'शोरूम स्पेस',
      prompt: 'टियर 1 और टियर 2 के लिए शोरूम क्षेत्र की क्या आवश्यकताएँ हैं?',
    },
  ],
  Hinglish: [
    {
      label: 'Tier 1 Investment Details',
      prompt: 'Tier 1 cities ke liye investment breakup (₹7,35,70,000 vs ₹7.5 Crore) aur admin fee / security rules kya hain?',
    },
    {
      label: 'Eligibility Rules',
      prompt: 'Franchise ke liye age, qualification aur CIBIL score ki kya eligibility hai?',
    },
    {
      label: 'Required Documents',
      prompt: 'Enquiry ke liye kaun-kaun se 8 documents chahiye hote hain?',
    },
    {
      label: 'Showroom Space',
      prompt: 'Showroom frontage, depth aur area requirements kya hain?',
    },
  ],
};
