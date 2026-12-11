-- Supabase PostgreSQL Schema, RLS, Storage, and Realtime Configuration
-- Portal: Independent Jewellery Franchise Resource (India)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Administrator Allowlist Table (maps strictly to Supabase Auth UIDs)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Preliminary Franchise Enquiries Table
CREATE TABLE IF NOT EXISTS public.franchise_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id text NOT NULL UNIQUE,
  submission_key text NOT NULL UNIQUE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  mobile text NOT NULL CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  city text NOT NULL CHECK (char_length(city) BETWEEN 2 AND 80),
  state text NOT NULL CHECK (char_length(state) BETWEEN 2 AND 80),
  investment_category text NOT NULL CHECK (
    investment_category IN (
      'Tier 1 (Approx. ₹7.5 Crore)',
      'Tier 2 (Approx. ₹2.5 Crore)',
      'Tier 3 (NA — Awaiting Confirmation)'
    )
  ),
  showroom_details text NOT NULL CHECK (char_length(showroom_details) BETWEEN 15 AND 600),
  acknowledged_terms boolean NOT NULL DEFAULT true CHECK (acknowledged_terms = true),
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'verified', 'archived')),
  admin_notes text,
  retention_expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 months'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_franchise_enquiries_identity
  ON public.franchise_enquiries (mobile, email, lower(city));

CREATE INDEX IF NOT EXISTS idx_franchise_enquiries_created_at
  ON public.franchise_enquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_franchise_enquiries_retention
  ON public.franchise_enquiries (retention_expires_at);

-- 3. Uploaded Supporting Documents Metadata Table
CREATE TABLE IF NOT EXISTS public.enquiry_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.franchise_enquiries(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  document_type text NOT NULL CHECK (char_length(document_type) BETWEEN 2 AND 60),
  original_filename text NOT NULL CHECK (char_length(original_filename) BETWEEN 1 AND 180),
  mime_type text NOT NULL CHECK (
    mime_type IN ('application/pdf', 'image/jpeg', 'image/png', 'video/mp4')
  ),
  size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiry_documents_enquiry_id
  ON public.enquiry_documents (enquiry_id);

-- 4. Serverless Edge Function Rate-Limiting Table (service_role only)
CREATE TABLE IF NOT EXISTS public.rate_limit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  bucket text NOT NULL,
  ip_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_events_lookup
  ON public.rate_limit_events (bucket, ip_hash, created_at DESC);

-- 5. Updated-At Trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_franchise_enquiries_updated_at ON public.franchise_enquiries;
CREATE TRIGGER trg_franchise_enquiries_updated_at
  BEFORE UPDATE ON public.franchise_enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Admin Role Verification Function for RLS Policies
CREATE OR REPLACE FUNCTION public.is_portal_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- 7. Row Level Security (RLS) Enablement & Least-Privilege Policies
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.franchise_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view own admin record" ON public.admin_users;
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can read all enquiries" ON public.franchise_enquiries;
CREATE POLICY "Admins can read all enquiries"
  ON public.franchise_enquiries
  FOR SELECT
  TO authenticated
  USING (public.is_portal_admin());

DROP POLICY IF EXISTS "Admins can update enquiry status and notes" ON public.franchise_enquiries;
CREATE POLICY "Admins can update enquiry status and notes"
  ON public.franchise_enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_portal_admin())
  WITH CHECK (public.is_portal_admin());

DROP POLICY IF EXISTS "Admins can delete enquiries for privacy or retention" ON public.franchise_enquiries;
CREATE POLICY "Admins can delete enquiries for privacy or retention"
  ON public.franchise_enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_portal_admin());

DROP POLICY IF EXISTS "Admins can view enquiry document metadata" ON public.enquiry_documents;
CREATE POLICY "Admins can view enquiry document metadata"
  ON public.enquiry_documents
  FOR SELECT
  TO authenticated
  USING (public.is_portal_admin());

DROP POLICY IF EXISTS "Admins can delete enquiry document metadata" ON public.enquiry_documents;
CREATE POLICY "Admins can delete enquiry document metadata"
  ON public.enquiry_documents
  FOR DELETE
  TO authenticated
  USING (public.is_portal_admin());

-- Note: Zero policies exist for anon or authenticated on rate_limit_events;
-- only Edge Functions running with SUPABASE_SERVICE_ROLE_KEY may access it.

-- 8. Private Supabase Storage Bucket & Policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'franchise-documents',
  'franchise-documents',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'video/mp4']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Admins can view private franchise documents" ON storage.objects;
CREATE POLICY "Admins can view private franchise documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'franchise-documents'
    AND public.is_portal_admin()
  );

DROP POLICY IF EXISTS "Admins can delete private franchise documents" ON storage.objects;
CREATE POLICY "Admins can delete private franchise documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'franchise-documents'
    AND public.is_portal_admin()
  );

-- 9. Enable Supabase Realtime for Live Admin Enquiry Updates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'franchise_enquiries'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.franchise_enquiries;
  END IF;
END;
$$;
