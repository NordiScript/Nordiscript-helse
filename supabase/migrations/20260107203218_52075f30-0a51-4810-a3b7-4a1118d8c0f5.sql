-- Create a security definer function to get user's organization_id without RLS recursion
CREATE OR REPLACE FUNCTION public.get_user_organization_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id
  FROM public.profiles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- Drop the problematic policies
DROP POLICY IF EXISTS "Users can view their organization" ON public.organizations;
DROP POLICY IF EXISTS "Users can view profiles in their organization" ON public.profiles;

-- Recreate the organizations policy using the security definer function
CREATE POLICY "Users can view their organization"
ON public.organizations
FOR SELECT
TO authenticated
USING (
  id = public.get_user_organization_id(auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.get_sub_orgs(public.get_user_organization_id(auth.uid())) AS sub_org_id
    WHERE sub_org_id = organizations.id
  )
);

-- Recreate the profiles policy using the security definer function
CREATE POLICY "Users can view profiles in their organization"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR (
    organization_id IS NOT NULL
    AND organization_id = public.get_user_organization_id(auth.uid())
  )
);