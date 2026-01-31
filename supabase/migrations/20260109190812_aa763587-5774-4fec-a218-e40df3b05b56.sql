-- =====================================================
-- CONSOLIDATE RLS POLICIES FOR PRICING_PLANS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view active pricing plans" ON public.pricing_plans;
DROP POLICY IF EXISTS "Super admins can manage pricing plans" ON public.pricing_plans;

-- Consolidated SELECT policy
CREATE POLICY "Select pricing plans"
ON public.pricing_plans FOR SELECT
USING (
  is_active = true
  OR has_role((SELECT auth.uid()), 'super_admin'::app_role)
);

-- INSERT policy (super admins only)
CREATE POLICY "Insert pricing plans"
ON public.pricing_plans FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
);

-- UPDATE policy (super admins only)
CREATE POLICY "Update pricing plans"
ON public.pricing_plans FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
);

-- DELETE policy (super admins only)
CREATE POLICY "Delete pricing plans"
ON public.pricing_plans FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
);