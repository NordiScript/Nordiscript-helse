-- Drop existing super_admin-only policies
DROP POLICY IF EXISTS "Super admin can insert user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Super admin can delete user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Super admin can update user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Super admin can view all user roles" ON public.user_roles;

-- Helper function to check if a user belongs to the same organization
CREATE OR REPLACE FUNCTION public.is_same_organization(_current_user_id uuid, _target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p1
    JOIN public.profiles p2 ON p1.organization_id = p2.organization_id
    WHERE p1.user_id = _current_user_id
      AND p2.user_id = _target_user_id
      AND p1.organization_id IS NOT NULL
  )
$$;

-- Allow super_admin to insert any role, or admin to insert 'professional' role for users in same org
CREATE POLICY "Manage user roles - insert"
ON public.user_roles
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'super_admin')
  OR (
    has_role(auth.uid(), 'admin')
    AND role = 'professional'
    AND is_same_organization(auth.uid(), user_id)
  )
);

-- Allow super_admin to delete any role, or admin to delete 'professional' role for users in same org
CREATE POLICY "Manage user roles - delete"
ON public.user_roles
FOR DELETE
USING (
  has_role(auth.uid(), 'super_admin')
  OR (
    has_role(auth.uid(), 'admin')
    AND role = 'professional'
    AND is_same_organization(auth.uid(), user_id)
  )
);

-- Allow super_admin to update any role, or admin to update 'professional' role for users in same org
CREATE POLICY "Manage user roles - update"
ON public.user_roles
FOR UPDATE
USING (
  has_role(auth.uid(), 'super_admin')
  OR (
    has_role(auth.uid(), 'admin')
    AND role = 'professional'
    AND is_same_organization(auth.uid(), user_id)
  )
);

-- Allow users to view their own roles, super_admin to view all, or admin to view roles in same org
CREATE POLICY "View user roles"
ON public.user_roles
FOR SELECT
USING (
  auth.uid() = user_id
  OR has_role(auth.uid(), 'super_admin')
  OR (
    has_role(auth.uid(), 'admin')
    AND is_same_organization(auth.uid(), user_id)
  )
);