-- Add pricing_plan_id column to profiles table for individual user pricing plans
ALTER TABLE public.profiles 
ADD COLUMN pricing_plan_id uuid REFERENCES public.pricing_plans(id) ON DELETE SET NULL;

-- Add index for better query performance
CREATE INDEX idx_profiles_pricing_plan_id ON public.profiles(pricing_plan_id);