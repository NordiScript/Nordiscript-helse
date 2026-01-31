-- Add columns to audit_logs for detailed change tracking
ALTER TABLE public.audit_logs
ADD COLUMN IF NOT EXISTS table_name text,
ADD COLUMN IF NOT EXISTS record_id uuid,
ADD COLUMN IF NOT EXISTS changes jsonb;

-- Update RLS to allow super_admins to view all audit logs
CREATE POLICY "Super admins can view all audit logs"
ON public.audit_logs
FOR SELECT
USING (public.has_role(auth.uid(), 'super_admin'::public.app_role));

-- Allow admins to view audit logs for their organization
CREATE POLICY "Admins can view organization audit logs"
ON public.audit_logs
FOR SELECT
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.organizations o
    WHERE o.id = audit_logs.record_id
    AND o.id = public.get_user_organization_id(auth.uid())
  )
);

-- Allow admins to insert audit logs
CREATE POLICY "Admins can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role) AND auth.uid() = user_id);

-- Allow super_admins to insert audit logs
CREATE POLICY "Super admins can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role) AND auth.uid() = user_id);