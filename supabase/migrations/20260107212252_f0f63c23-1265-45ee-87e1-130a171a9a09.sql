-- Allow super_admin to bypass tenancy restrictions

-- organizations
CREATE POLICY "Super admins can manage organizations"
ON public.organizations
FOR ALL
USING (public.has_role(auth.uid(), 'super_admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role));

-- profiles
CREATE POLICY "Super admins can view all profiles"
ON public.profiles
FOR SELECT
USING (public.has_role(auth.uid(), 'super_admin'::public.app_role));

CREATE POLICY "Super admins can update any profile"
ON public.profiles
FOR UPDATE
USING (public.has_role(auth.uid(), 'super_admin'::public.app_role));

CREATE POLICY "Super admins can insert profiles"
ON public.profiles
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role));

-- interactions
CREATE POLICY "Super admins can manage interactions"
ON public.interactions
FOR ALL
USING (public.has_role(auth.uid(), 'super_admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role));

-- consultation_sessions
CREATE POLICY "Super admins can manage consultation sessions"
ON public.consultation_sessions
FOR ALL
USING (public.has_role(auth.uid(), 'super_admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role));

-- Transcriptions
CREATE POLICY "Super admins can manage transcriptions"
ON public."Transcriptions"
FOR ALL
USING (public.has_role(auth.uid(), 'super_admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role));
