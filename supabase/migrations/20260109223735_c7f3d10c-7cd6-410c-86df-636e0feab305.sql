-- Create a helper function to check if user is professional
CREATE OR REPLACE FUNCTION public.is_professional(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = 'professional'
  )
$$;

-- Create a function to check if user can manage organization members
-- Professional users can manage members in their own organization
CREATE OR REPLACE FUNCTION public.can_manage_org_members(_user_id uuid, _organization_id uuid)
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
    -- Admins can manage any organization
    has_role(_user_id, 'admin'::app_role)
    OR
    -- Professional users can manage their own organization
    (
      has_role(_user_id, 'professional'::app_role)
      AND get_user_organization_id(_user_id) = _organization_id
    )
$$;