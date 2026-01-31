-- Drop the existing direction check constraint
ALTER TABLE public.email_logs DROP CONSTRAINT IF EXISTS email_logs_direction_check;

-- Add a new constraint that allows both naming conventions
ALTER TABLE public.email_logs ADD CONSTRAINT email_logs_direction_check 
CHECK (direction = ANY (ARRAY['incoming'::text, 'outgoing'::text, 'inbound'::text, 'outbound'::text]));

-- Update the default to use 'inbound' which is more common
ALTER TABLE public.email_logs ALTER COLUMN direction SET DEFAULT 'inbound';