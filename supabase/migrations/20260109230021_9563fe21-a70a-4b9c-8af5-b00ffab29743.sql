-- Add RLS policies for super_admin to manage user_roles

-- Allow super_admin to insert roles
CREATE POLICY "Super admin can insert user roles"
ON public.user_roles
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'super_admin'));

-- Allow super_admin to delete roles
CREATE POLICY "Super admin can delete user roles"
ON public.user_roles
FOR DELETE
USING (has_role(auth.uid(), 'super_admin'));

-- Allow super_admin to update roles
CREATE POLICY "Super admin can update user roles"
ON public.user_roles
FOR UPDATE
USING (has_role(auth.uid(), 'super_admin'));

-- Allow super_admin to view all roles (not just their own)
CREATE POLICY "Super admin can view all user roles"
ON public.user_roles
FOR SELECT
USING (has_role(auth.uid(), 'super_admin'));