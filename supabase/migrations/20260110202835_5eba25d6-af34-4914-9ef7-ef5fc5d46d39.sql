-- Add custom pricing support per organization for individual pricing plans
-- This allows setting customer-specific prices for each pricing plan, similar to language package

CREATE TABLE public.organization_plan_pricing (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  pricing_plan_id UUID NOT NULL REFERENCES public.pricing_plans(id) ON DELETE CASCADE,
  use_custom_price BOOLEAN NOT NULL DEFAULT false,
  custom_price NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Ensure unique combination of org and plan
  UNIQUE(organization_id, pricing_plan_id)
);

-- Enable RLS
ALTER TABLE public.organization_plan_pricing ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Super admins and admins can view all org plan pricing"
ON public.organization_plan_pricing
FOR SELECT
USING (
  has_role(auth.uid(), 'super_admin') OR 
  has_role(auth.uid(), 'admin')
);

CREATE POLICY "Super admins and admins can insert org plan pricing"
ON public.organization_plan_pricing
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'super_admin') OR 
  has_role(auth.uid(), 'admin')
);

CREATE POLICY "Super admins and admins can update org plan pricing"
ON public.organization_plan_pricing
FOR UPDATE
USING (
  has_role(auth.uid(), 'super_admin') OR 
  has_role(auth.uid(), 'admin')
);

CREATE POLICY "Super admins and admins can delete org plan pricing"
ON public.organization_plan_pricing
FOR DELETE
USING (
  has_role(auth.uid(), 'super_admin') OR 
  has_role(auth.uid(), 'admin')
);

-- Trigger for updated_at
CREATE TRIGGER update_organization_plan_pricing_updated_at
BEFORE UPDATE ON public.organization_plan_pricing
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster lookups
CREATE INDEX idx_org_plan_pricing_org_id ON public.organization_plan_pricing(organization_id);
CREATE INDEX idx_org_plan_pricing_plan_id ON public.organization_plan_pricing(pricing_plan_id);