-- Add default professional plan column to organizations
ALTER TABLE public.organizations
ADD COLUMN default_professional_plan_id uuid REFERENCES public.pricing_plans(id) ON DELETE SET NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.organizations.default_professional_plan_id IS 'The pricing plan automatically assigned to members when they receive the professional role';