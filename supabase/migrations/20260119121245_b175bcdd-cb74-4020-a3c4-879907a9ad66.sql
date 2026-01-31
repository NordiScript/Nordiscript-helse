-- Add slug column for stable addon package identification across environments
ALTER TABLE public.addon_packages 
ADD COLUMN slug TEXT UNIQUE;

-- Add index for fast lookups
CREATE INDEX idx_addon_packages_slug ON public.addon_packages(slug);

-- Populate existing packages with slugs
UPDATE public.addon_packages SET slug = 'language_pack' WHERE name ILIKE '%språkpakke%' OR name ILIKE '%language%';
UPDATE public.addon_packages SET slug = 'board_meeting' WHERE name ILIKE '%styremøte%' OR name ILIKE '%board%';
UPDATE public.addon_packages SET slug = 'internal_meeting' WHERE name ILIKE '%internmøte%' OR name ILIKE '%internal%';
UPDATE public.addon_packages SET slug = 'lecture_notes' WHERE name ILIKE '%forelesning%' OR name ILIKE '%lecture%';
UPDATE public.addon_packages SET slug = 'group_work' WHERE name ILIKE '%gruppeoppgave%' OR name ILIKE '%group%';

-- Add comment for documentation
COMMENT ON COLUMN public.addon_packages.slug IS 'Stable identifier for addon packages, used in code instead of UUIDs or localized names';