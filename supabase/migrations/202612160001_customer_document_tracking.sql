-- Additive Migration: Customer Document Upload & Approval Tracking System
-- Preserves all existing franchise_enquiries, enquiry_documents, admin_users,
-- rate_limit_events, RLS protections, and private storage bucket data intact.

-- 1. Extend public.enquiry_documents additively for status tracking & version history
ALTER TABLE public.enquiry_documents
  ADD COLUMN IF NOT EXISTS document_status text NOT NULL DEFAULT 'UPLOADED',
  ADD COLUMN IF NOT EXISTS version_number integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS is_current boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS replaced_by_id uuid REFERENCES public.enquiry_documents(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS rejection_reason text,
  ADD COLUMN IF NOT EXISTS admin_notes text,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_enquiry_documents_status'
      AND conrelid = 'public.enquiry_documents'::regclass
  ) THEN
    ALTER TABLE public.enquiry_documents
      ADD CONSTRAINT chk_enquiry_documents_status
      CHECK (
        document_status IN (
          'PENDING',
          'UPLOADED',
          'UNDER REVIEW',
          'APPROVED',
          'REJECTED',
          'RESUBMISSION REQUIRED'
        )
      );
  END IF;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_enquiry_documents_version_positive'
      AND conrelid = 'public.enquiry_documents'::regclass
  ) THEN
    ALTER TABLE public.enquiry_documents
      ADD CONSTRAINT chk_enquiry_documents_version_positive
      CHECK (version_number >= 1);
  END IF;
END;
$$;

-- Enforce at most one active current document per (enquiry_id, document_type)
CREATE UNIQUE INDEX IF NOT EXISTS uq_enquiry_documents_current_category
  ON public.enquiry_documents (enquiry_id, document_type)
  WHERE is_current = true;

CREATE INDEX IF NOT EXISTS idx_enquiry_documents_enquiry_category_version
  ON public.enquiry_documents (enquiry_id, document_type, version_number DESC);

DROP TRIGGER IF EXISTS trg_enquiry_documents_updated_at ON public.enquiry_documents;
CREATE TRIGGER trg_enquiry_documents_updated_at
  BEFORE UPDATE ON public.enquiry_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. Admin Review & Document Version Audit History Table
CREATE TABLE IF NOT EXISTS public.document_review_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.enquiry_documents(id) ON DELETE CASCADE,
  enquiry_id uuid NOT NULL REFERENCES public.franchise_enquiries(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  version_number integer NOT NULL DEFAULT 1,
  action text NOT NULL CHECK (
    action IN ('uploaded', 'replaced', 'status_changed', 'approved', 'rejected', 'resubmission_required')
  ),
  previous_status text,
  new_status text NOT NULL CHECK (
    new_status IN (
      'PENDING',
      'UPLOADED',
      'UNDER REVIEW',
      'APPROVED',
      'REJECTED',
      'RESUBMISSION REQUIRED'
    )
  ),
  reason text,
  admin_notes text,
  actor_type text NOT NULL CHECK (actor_type IN ('customer', 'admin', 'system')),
  actor_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_document_review_history_enquiry_id
  ON public.document_review_history (enquiry_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_document_review_history_document_id
  ON public.document_review_history (document_id, created_at DESC);

-- 3. Strict Row Level Security (RLS)
-- Note: Zero policies for anon on franchise_enquiries, enquiry_documents, or
-- document_review_history. Customers access strictly via signed Edge Functions.
ALTER TABLE public.document_review_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can update enquiry document review status" ON public.enquiry_documents;
CREATE POLICY "Admins can update enquiry document review status"
  ON public.enquiry_documents
  FOR UPDATE
  TO authenticated
  USING (public.is_portal_admin())
  WITH CHECK (public.is_portal_admin());

DROP POLICY IF EXISTS "Admins can view document review history" ON public.document_review_history;
CREATE POLICY "Admins can view document review history"
  ON public.document_review_history
  FOR SELECT
  TO authenticated
  USING (public.is_portal_admin());

DROP POLICY IF EXISTS "Admins can insert document review history" ON public.document_review_history;
CREATE POLICY "Admins can insert document review history"
  ON public.document_review_history
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_portal_admin());

-- 4. Enable Realtime on enquiry_documents for Admin live review updates (safe idempotent block)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'enquiry_documents'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.enquiry_documents;
  END IF;
END;
$$;
