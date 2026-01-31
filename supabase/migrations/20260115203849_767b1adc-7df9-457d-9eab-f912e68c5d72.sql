-- Add price_includes_vat column to pricing_plans
ALTER TABLE public.pricing_plans
ADD COLUMN price_includes_vat boolean NOT NULL DEFAULT false;

-- Set existing student plans to include VAT by default
UPDATE public.pricing_plans
SET price_includes_vat = true
WHERE persona = 'student';

-- Add comment for documentation
COMMENT ON COLUMN public.pricing_plans.price_includes_vat IS 'Whether the displayed price includes VAT. True for B2C (student), false for B2B (other personas).';