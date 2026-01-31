-- Add new fields to organizations table
ALTER TABLE public.organizations
ADD COLUMN IF NOT EXISTS website text,
ADD COLUMN IF NOT EXISTS invoice_email text,
ADD COLUMN IF NOT EXISTS primary_contact_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Add new fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS department text,
ADD COLUMN IF NOT EXISTS notes text;

-- Create index for primary_contact lookup
CREATE INDEX IF NOT EXISTS idx_organizations_primary_contact ON public.organizations(primary_contact_id);