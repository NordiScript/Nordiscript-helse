-- Allow individual users (not in organizations) to manage their own addon packages

-- Users can insert their own addon packages
CREATE POLICY "Users can insert own addon packages"
ON public.user_addon_packages
FOR INSERT
WITH CHECK (
    -- User must be authenticated
    auth.uid() IS NOT NULL
    AND
    -- Profile must belong to the authenticated user
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = user_addon_packages.profile_id
        AND profiles.user_id = auth.uid()
    )
    AND
    -- User must NOT be part of an organization (individual user only)
    NOT EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.user_id = auth.uid()
        AND profiles.organization_id IS NOT NULL
    )
);

-- Users can update their own addon packages
CREATE POLICY "Users can update own addon packages"
ON public.user_addon_packages
FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = user_addon_packages.profile_id
        AND profiles.user_id = auth.uid()
    )
    AND
    NOT EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.user_id = auth.uid()
        AND profiles.organization_id IS NOT NULL
    )
);

-- Drop deprecated professional policies
DROP POLICY IF EXISTS "Professionals can view own org user addon packages" ON public.user_addon_packages;
DROP POLICY IF EXISTS "Professionals can insert for org members" ON public.user_addon_packages;
DROP POLICY IF EXISTS "Professionals can update for org members" ON public.user_addon_packages;