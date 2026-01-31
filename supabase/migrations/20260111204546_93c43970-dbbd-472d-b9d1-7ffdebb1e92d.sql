-- Fix security issue: language_package_settings SELECT policy should require authentication
-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Select language package settings" ON public.language_package_settings;

-- Create new policy that requires authentication
CREATE POLICY "Select language package settings" 
ON public.language_package_settings 
FOR SELECT 
USING (auth.uid() IS NOT NULL);