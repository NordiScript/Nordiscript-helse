-- Drop the existing can_manage_org_members function first (parameter order was different)
DROP FUNCTION IF EXISTS public.can_manage_org_members(uuid, uuid);

-- Recreate with correct parameter order matching existing calls
CREATE OR REPLACE FUNCTION public.can_manage_org_members(_organization_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Super admins can manage any organization
    has_role(_user_id, 'super_admin'::app_role)
    OR
    -- Admins can manage their own organization
    (
      has_role(_user_id, 'admin'::app_role)
      AND get_user_organization_id(_user_id) = _organization_id
    )
$$;