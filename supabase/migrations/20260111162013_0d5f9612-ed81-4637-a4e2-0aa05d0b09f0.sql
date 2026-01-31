-- Add preferred_language column to profiles
ALTER TABLE public.profiles
ADD COLUMN preferred_language text DEFAULT 'no';

-- Add comment for documentation
COMMENT ON COLUMN public.profiles.preferred_language IS 'User preferred language code (no, en, sv, da, fi, de, uk)';