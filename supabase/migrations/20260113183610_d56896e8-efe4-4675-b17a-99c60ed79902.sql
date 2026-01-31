-- Add display_name column to pricing_plans table
ALTER TABLE public.pricing_plans 
ADD COLUMN display_name text;

-- Copy existing names to display_name as initial value
UPDATE public.pricing_plans 
SET display_name = name 
WHERE display_name IS NULL;

-- Add comment explaining the columns
COMMENT ON COLUMN public.pricing_plans.name IS 'Internal unique name for system reference (e.g., professional_v2)';
COMMENT ON COLUMN public.pricing_plans.display_name IS 'Marketing name shown to users on the website (e.g., Profesjonell)';