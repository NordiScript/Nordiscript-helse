-- 1. Add persona column to pricing_plans (nullable to preserve existing data)
ALTER TABLE public.pricing_plans 
ADD COLUMN IF NOT EXISTS persona text DEFAULT NULL;

-- Add index for filtering by persona
CREATE INDEX IF NOT EXISTS idx_pricing_plans_persona ON public.pricing_plans(persona);

-- 2. Create addon_packages table for add-on packages (like language package)
CREATE TABLE IF NOT EXISTS public.addon_packages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  base_price numeric NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.addon_packages ENABLE ROW LEVEL SECURITY;

-- RLS policies for addon_packages
CREATE POLICY "Anyone can view active addon packages" 
ON public.addon_packages 
FOR SELECT 
USING (is_active = true OR has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can manage addon packages" 
ON public.addon_packages 
FOR ALL 
USING (has_role(auth.uid(), 'super_admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

-- 3. Create addon_package_persona_pricing for persona-specific prices
CREATE TABLE IF NOT EXISTS public.addon_package_persona_pricing (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  addon_package_id uuid NOT NULL REFERENCES public.addon_packages(id) ON DELETE CASCADE,
  persona text NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(addon_package_id, persona)
);

-- Enable RLS
ALTER TABLE public.addon_package_persona_pricing ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Anyone can view addon persona pricing" 
ON public.addon_package_persona_pricing 
FOR SELECT 
USING (is_active = true OR has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can manage addon persona pricing" 
ON public.addon_package_persona_pricing 
FOR ALL 
USING (has_role(auth.uid(), 'super_admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

-- Index for lookups
CREATE INDEX IF NOT EXISTS idx_addon_persona_pricing_lookup 
ON public.addon_package_persona_pricing(addon_package_id, persona);

-- 4. Create customer_price_overrides table
CREATE TABLE IF NOT EXISTS public.customer_price_overrides (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  pricing_plan_id uuid REFERENCES public.pricing_plans(id) ON DELETE CASCADE,
  addon_package_id uuid REFERENCES public.addon_packages(id) ON DELETE CASCADE,
  custom_price numeric NOT NULL,
  notes text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  -- Ensure at least one of pricing_plan_id or addon_package_id is set
  CONSTRAINT customer_price_override_target CHECK (
    (pricing_plan_id IS NOT NULL AND addon_package_id IS NULL) OR
    (pricing_plan_id IS NULL AND addon_package_id IS NOT NULL)
  ),
  -- Unique constraint per organization and target
  UNIQUE(organization_id, pricing_plan_id),
  UNIQUE(organization_id, addon_package_id)
);

-- Enable RLS
ALTER TABLE public.customer_price_overrides ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Super admins and admins can view price overrides" 
ON public.customer_price_overrides 
FOR SELECT 
USING (
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  has_role(auth.uid(), 'admin'::app_role) OR
  organization_id = get_user_organization_id(auth.uid())
);

CREATE POLICY "Super admins and admins can manage price overrides" 
ON public.customer_price_overrides 
FOR ALL 
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Index for lookups
CREATE INDEX IF NOT EXISTS idx_customer_price_overrides_org 
ON public.customer_price_overrides(organization_id);

-- 5. Create customer_subscriptions table
CREATE TABLE IF NOT EXISTS public.customer_subscriptions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  pricing_plan_id uuid REFERENCES public.pricing_plans(id) ON DELETE SET NULL,
  addon_package_id uuid REFERENCES public.addon_packages(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending', 'cancelled')),
  activated_at timestamp with time zone,
  deactivated_at timestamp with time zone,
  expires_at timestamp with time zone,
  notes text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  -- Ensure at least one of pricing_plan_id or addon_package_id is set
  CONSTRAINT customer_subscription_target CHECK (
    pricing_plan_id IS NOT NULL OR addon_package_id IS NOT NULL
  )
);

-- Enable RLS
ALTER TABLE public.customer_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "View customer subscriptions" 
ON public.customer_subscriptions 
FOR SELECT 
USING (
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  has_role(auth.uid(), 'admin'::app_role) OR
  organization_id = get_user_organization_id(auth.uid())
);

CREATE POLICY "Manage customer subscriptions" 
ON public.customer_subscriptions 
FOR ALL 
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Indexes for lookups
CREATE INDEX IF NOT EXISTS idx_customer_subscriptions_org 
ON public.customer_subscriptions(organization_id);
CREATE INDEX IF NOT EXISTS idx_customer_subscriptions_status 
ON public.customer_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_customer_subscriptions_plan 
ON public.customer_subscriptions(pricing_plan_id);
CREATE INDEX IF NOT EXISTS idx_customer_subscriptions_addon 
ON public.customer_subscriptions(addon_package_id);

-- 6. Create triggers for updated_at
CREATE TRIGGER update_addon_packages_updated_at
BEFORE UPDATE ON public.addon_packages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_addon_persona_pricing_updated_at
BEFORE UPDATE ON public.addon_package_persona_pricing
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customer_price_overrides_updated_at
BEFORE UPDATE ON public.customer_price_overrides
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customer_subscriptions_updated_at
BEFORE UPDATE ON public.customer_subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 7. Migrate existing language_package data to addon_packages
INSERT INTO public.addon_packages (name, description, base_price, is_active)
SELECT 
  'Språkpakke' as name,
  COALESCE(description, 'Språkpakke - tilleggsmodul for flerspråklig støtte') as description,
  default_price as base_price,
  is_active
FROM public.language_package_settings
LIMIT 1
ON CONFLICT DO NOTHING;

-- 8. Add comment for documentation
COMMENT ON TABLE public.addon_packages IS 'Add-on packages that can be purchased in addition to base plans';
COMMENT ON TABLE public.addon_package_persona_pricing IS 'Persona-specific pricing for addon packages';
COMMENT ON TABLE public.customer_price_overrides IS 'Customer-specific price overrides for plans and addons';
COMMENT ON TABLE public.customer_subscriptions IS 'Customer subscriptions linking organizations to their active plans and addons';
COMMENT ON COLUMN public.pricing_plans.persona IS 'Optional persona filter (helse, student, field, business)';