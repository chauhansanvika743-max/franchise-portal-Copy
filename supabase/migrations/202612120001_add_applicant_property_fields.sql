-- Additive non-destructive migration for expanded applicant & showroom property fields
-- Preserves all existing franchise_enquiries rows intact

ALTER TABLE public.franchise_enquiries
  ADD COLUMN IF NOT EXISTS preferred_tier text,
  ADD COLUMN IF NOT EXISTS investment_capacity text,
  ADD COLUMN IF NOT EXISTS available_commercial_property text,
  ADD COLUMN IF NOT EXISTS available_showroom_area_sqft text,
  ADD COLUMN IF NOT EXISTS property_location text,
  ADD COLUMN IF NOT EXISTS workshop_availability text;

-- Safely update investment_category check constraint to support both updated and legacy labels
DO $$
DECLARE
  constraint_name_var text;
BEGIN
  SELECT c.conname
    INTO constraint_name_var
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  JOIN pg_namespace n ON t.relnamespace = n.oid
  WHERE n.nspname = 'public'
    AND t.relname = 'franchise_enquiries'
    AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) ILIKE '%investment_category%';

  IF constraint_name_var IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.franchise_enquiries DROP CONSTRAINT %I', constraint_name_var);
  END IF;
END;
$$;

ALTER TABLE public.franchise_enquiries
  ADD CONSTRAINT chk_franchise_enquiries_investment_category
  CHECK (
    investment_category IN (
      'Tier 1 (₹7,35,70,000 Components / ₹7.5 Crore Document Stated)',
      'Tier 2 (To be confirmed)',
      'Tier 3 (To be confirmed)',
      'Tier 1',
      'Tier 2',
      'Tier 3',
      'Tier 1 (Approx. ₹7.5 Crore)',
      'Tier 2 (Approx. ₹2.5 Crore)',
      'Tier 3 (NA — Awaiting Confirmation)'
    )
  );
