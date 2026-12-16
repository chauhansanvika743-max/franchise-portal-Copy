export const APPROVED_DOCUMENT_CATEGORIES = [
  'Aadhaar / Voter ID / Driving Licence',
  'PAN Card',
  'Proposed Showroom Land Documents',
  'Last Educational Qualification Certificate',
  'Bank Statement (Minimum 3 Months)',
  'Income Tax Return (Last 2 Years)',
  'Passport-Size Photograph',
  '360-Degree Showroom Site Video (MP4)',
] as const;

export type ApprovedDocumentCategory = (typeof APPROVED_DOCUMENT_CATEGORIES)[number];

export const DOCUMENT_CATEGORY_HINTS: Record<
  ApprovedDocumentCategory,
  { acceptedHint: string; description: string }
> = {
  'Aadhaar / Voter ID / Driving Licence': {
    acceptedHint: 'PDF, JPG/JPEG, PNG (max 10 MB)',
    description: 'Government-issued identity proof of the primary applicant.',
  },
  'PAN Card': {
    acceptedHint: 'PDF, JPG/JPEG, PNG (max 10 MB)',
    description: 'Clear copy of Permanent Account Number (PAN) card.',
  },
  'Proposed Showroom Land Documents': {
    acceptedHint: 'PDF, JPG/JPEG, PNG (max 10 MB)',
    description: 'Ownership deed, commercial lease agreement, or property allotment record.',
  },
  'Last Educational Qualification Certificate': {
    acceptedHint: 'PDF, JPG/JPEG, PNG (max 10 MB)',
    description: 'Latest academic degree or board qualification certificate.',
  },
  'Bank Statement (Minimum 3 Months)': {
    acceptedHint: 'PDF, JPG/JPEG, PNG (max 10 MB)',
    description: 'Recent bank statements covering at least the last 3 consecutive months.',
  },
  'Income Tax Return (Last 2 Years)': {
    acceptedHint: 'PDF, JPG/JPEG, PNG (max 10 MB)',
    description: 'Filed ITR acknowledgements / computation records for the last 2 assessment years.',
  },
  'Passport-Size Photograph': {
    acceptedHint: 'JPG/JPEG, PNG, PDF (max 10 MB)',
    description: 'Recent passport-size colour photograph of the applicant.',
  },
  '360-Degree Showroom Site Video (MP4)': {
    acceptedHint: 'MP4 video (max 10 MB)',
    description: 'Walkthrough video capturing frontage, access road, and interior commercial area.',
  },
};

export type DocumentReviewStatus =
  | 'PENDING'
  | 'UPLOADED'
  | 'UNDER REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'RESUBMISSION REQUIRED';

export const DOCUMENT_STATUS_LABELS: Record<DocumentReviewStatus, string> = {
  PENDING: 'PENDING',
  UPLOADED: 'UPLOADED',
  'UNDER REVIEW': 'UNDER REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  'RESUBMISSION REQUIRED': 'RESUBMISSION REQUIRED',
};

export const DOCUMENT_STATUS_MESSAGES: Record<DocumentReviewStatus, string> = {
  PENDING: 'Please upload this document.',
  UPLOADED: 'Your document has been uploaded and is awaiting review.',
  'UNDER REVIEW': 'Your document is currently being reviewed.',
  APPROVED: 'Your document has been approved.',
  REJECTED: 'Your document was rejected. Please check the reason and upload it again.',
  'RESUBMISSION REQUIRED':
    'Resubmission is required. Please check the reason and upload a revised document.',
};

export const DOCUMENT_STATUS_BADGE_CLASSES: Record<DocumentReviewStatus, string> = {
  PENDING: 'border-[#D8CFC0] bg-[#FAF8F5] text-[#6E655E]',
  UPLOADED: 'border-[#8A6522]/35 bg-[#FAF5EA] text-[#8A6522]',
  'UNDER REVIEW': 'border-amber-700/35 bg-amber-50 text-amber-800',
  APPROVED: 'border-emerald-700/35 bg-emerald-50 text-emerald-800',
  REJECTED: 'border-[#7C1D26]/35 bg-[#7C1D26]/10 text-[#7C1D26]',
  'RESUBMISSION REQUIRED': 'border-[#7C1D26]/40 bg-[#7C1D26]/10 text-[#7C1D26]',
};

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'video/mp4',
] as const;

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;
