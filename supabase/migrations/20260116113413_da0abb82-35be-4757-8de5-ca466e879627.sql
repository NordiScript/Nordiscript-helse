-- Add personas column to organizations table to support multiple personas per organization
ALTER TABLE public.organizations 
ADD COLUMN personas text[] DEFAULT '{}';

-- Add comment for documentation
COMMENT ON COLUMN public.organizations.personas IS 'Array of persona types this organization uses (helse, student, field, business)';