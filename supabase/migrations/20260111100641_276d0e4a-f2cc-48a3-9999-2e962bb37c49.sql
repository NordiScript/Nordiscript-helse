-- Make from_email nullable or set a default value
ALTER TABLE public.email_logs
ALTER COLUMN from_email DROP NOT NULL;

-- Make to_email nullable or set a default value  
ALTER TABLE public.email_logs
ALTER COLUMN to_email DROP NOT NULL;

-- Ensure status has a sensible default (already has 'pending' but let's be sure)
ALTER TABLE public.email_logs
ALTER COLUMN status SET DEFAULT 'pending';