-- Create table for tracking addon package activations per user
CREATE TABLE public.user_addon_packages (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    addon_package_id UUID NOT NULL REFERENCES public.addon_packages(id) ON DELETE CASCADE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    activated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    deactivated_at TIMESTAMP WITH TIME ZONE,
    activated_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(profile_id, addon_package_id)
);

-- Enable RLS
ALTER TABLE public.user_addon_packages ENABLE ROW LEVEL SECURITY;

-- Policy: Super admins and admins can view all
CREATE POLICY "Admins can view all user addon packages"
ON public.user_addon_packages
FOR SELECT
USING (
    has_role(auth.uid(), 'super_admin'::app_role) OR 
    has_role(auth.uid(), 'admin'::app_role)
);

-- Policy: Professionals can view their own organization members
CREATE POLICY "Professionals can view own org user addon packages"
ON public.user_addon_packages
FOR SELECT
USING (
    has_role(auth.uid(), 'professional'::app_role) AND
    EXISTS (
        SELECT 1 FROM profiles p1
        JOIN profiles p2 ON p1.organization_id = p2.organization_id
        WHERE p1.user_id = auth.uid()
        AND p2.id = user_addon_packages.profile_id
    )
);

-- Policy: Users can view their own addon packages
CREATE POLICY "Users can view own addon packages"
ON public.user_addon_packages
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = user_addon_packages.profile_id
        AND profiles.user_id = auth.uid()
    )
);

-- Policy: Admins can insert
CREATE POLICY "Admins can insert user addon packages"
ON public.user_addon_packages
FOR INSERT
WITH CHECK (
    has_role(auth.uid(), 'super_admin'::app_role) OR 
    has_role(auth.uid(), 'admin'::app_role)
);

-- Policy: Professionals can insert for their org members
CREATE POLICY "Professionals can insert for org members"
ON public.user_addon_packages
FOR INSERT
WITH CHECK (
    has_role(auth.uid(), 'professional'::app_role) AND
    EXISTS (
        SELECT 1 FROM profiles p1
        JOIN profiles p2 ON p1.organization_id = p2.organization_id
        WHERE p1.user_id = auth.uid()
        AND p2.id = user_addon_packages.profile_id
    )
);

-- Policy: Admins can update
CREATE POLICY "Admins can update user addon packages"
ON public.user_addon_packages
FOR UPDATE
USING (
    has_role(auth.uid(), 'super_admin'::app_role) OR 
    has_role(auth.uid(), 'admin'::app_role)
);

-- Policy: Professionals can update for their org members
CREATE POLICY "Professionals can update for org members"
ON public.user_addon_packages
FOR UPDATE
USING (
    has_role(auth.uid(), 'professional'::app_role) AND
    EXISTS (
        SELECT 1 FROM profiles p1
        JOIN profiles p2 ON p1.organization_id = p2.organization_id
        WHERE p1.user_id = auth.uid()
        AND p2.id = user_addon_packages.profile_id
    )
);

-- Add trigger for updated_at
CREATE TRIGGER update_user_addon_packages_updated_at
BEFORE UPDATE ON public.user_addon_packages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();