-- Drop foreign key constraint first
ALTER TABLE public.organizations 
DROP CONSTRAINT IF EXISTS organizations_language_package_purchased_by_fkey;

-- Drop legacy language package columns from organizations table
ALTER TABLE public.organizations
DROP COLUMN IF EXISTS has_language_package,
DROP COLUMN IF EXISTS language_package_use_custom_price,
DROP COLUMN IF EXISTS language_package_custom_price,
DROP COLUMN IF EXISTS language_package_purchased_at,
DROP COLUMN IF EXISTS language_package_purchased_by,
DROP COLUMN IF EXISTS language_package_self_service_enabled;

-- Drop the legacy language_package_settings table (no longer needed)
DROP TABLE IF EXISTS public.language_package_settings;