-- Enable RLS on interactions table
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;

-- Allow admins full access to interactions
CREATE POLICY "Admins can manage interactions"
ON public.interactions
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Allow users to view interactions for their organization
CREATE POLICY "Users can view their organization interactions"
ON public.interactions
FOR SELECT
TO authenticated
USING (
  organization_id = public.get_user_organization_id(auth.uid())
);

-- Allow authenticated users to create interactions
CREATE POLICY "Users can create interactions"
ON public.interactions
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = created_by
);