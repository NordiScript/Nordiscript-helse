-- Create table for enterprise/corporate pricing agreements
CREATE TABLE public.enterprise_pricing (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Konsernabonnement',
  description TEXT,
  setup_fee NUMERIC NOT NULL DEFAULT 0,
  monthly_price NUMERIC NOT NULL DEFAULT 0,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  billing_interval TEXT NOT NULL DEFAULT 'month',
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add index for organization lookups
CREATE INDEX idx_enterprise_pricing_organization ON public.enterprise_pricing(organization_id);

-- Enable RLS
ALTER TABLE public.enterprise_pricing ENABLE ROW LEVEL SECURITY;

-- Only super_admin can manage enterprise pricing
CREATE POLICY "Select enterprise pricing"
ON public.enterprise_pricing
FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (organization_id = get_user_organization_id((SELECT auth.uid())))
);

CREATE POLICY "Insert enterprise pricing"
ON public.enterprise_pricing
FOR INSERT
WITH CHECK (has_role((SELECT auth.uid()), 'super_admin'::app_role));

CREATE POLICY "Update enterprise pricing"
ON public.enterprise_pricing
FOR UPDATE
USING (has_role((SELECT auth.uid()), 'super_admin'::app_role));

CREATE POLICY "Delete enterprise pricing"
ON public.enterprise_pricing
FOR DELETE
USING (has_role((SELECT auth.uid()), 'super_admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_enterprise_pricing_updated_at
BEFORE UPDATE ON public.enterprise_pricing
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();