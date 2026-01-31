-- Add self-service purchase option for language package
ALTER TABLE public.organizations
ADD COLUMN language_package_self_service_enabled boolean NOT NULL DEFAULT false;

-- Add column to track who enabled/purchased the language package
ALTER TABLE public.organizations
ADD COLUMN language_package_purchased_by uuid REFERENCES public.profiles(id),
ADD COLUMN language_package_purchased_at timestamp with time zone;

-- Add comment for clarity
COMMENT ON COLUMN public.organizations.language_package_self_service_enabled IS 'Whether members of this organization can self-purchase the language package';
COMMENT ON COLUMN public.organizations.language_package_purchased_by IS 'Profile ID of the user who purchased/activated the language package';
COMMENT ON COLUMN public.organizations.language_package_purchased_at IS 'When the language package was purchased/activated';