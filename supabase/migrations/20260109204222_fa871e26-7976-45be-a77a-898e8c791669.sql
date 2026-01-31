-- Add pricing_plan_id to organizations to link to pricing_plans
ALTER TABLE public.organizations
ADD COLUMN IF NOT EXISTS pricing_plan_id uuid NULL;

-- Optional FK (allows null)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'organizations_pricing_plan_id_fkey'
  ) THEN
    ALTER TABLE public.organizations
    ADD CONSTRAINT organizations_pricing_plan_id_fkey
    FOREIGN KEY (pricing_plan_id) REFERENCES public.pricing_plans(id)
    ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_organizations_pricing_plan_id
ON public.organizations(pricing_plan_id);

-- RLS already enabled on organizations; no policy change needed because column is on same table.
