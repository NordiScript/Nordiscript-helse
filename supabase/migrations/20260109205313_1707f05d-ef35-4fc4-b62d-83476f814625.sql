-- Remove the deprecated plan_type column
ALTER TABLE public.organizations DROP COLUMN IF EXISTS plan_type;