-- Migrate existing plan_type to pricing_plan_id by matching names
UPDATE public.organizations o
SET pricing_plan_id = pp.id
FROM public.pricing_plans pp
WHERE o.plan_type::text = pp.name
  AND o.pricing_plan_id IS NULL;