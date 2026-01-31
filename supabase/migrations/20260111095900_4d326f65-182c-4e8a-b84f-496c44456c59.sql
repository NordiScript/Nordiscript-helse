-- Set default value for direction column (inbound for incoming emails)
ALTER TABLE public.email_logs
ALTER COLUMN direction SET DEFAULT 'inbound';

-- Set default value for email_type column
ALTER TABLE public.email_logs
ALTER COLUMN email_type SET DEFAULT 'support';

-- Make email_type nullable in case it's not provided
ALTER TABLE public.email_logs
ALTER COLUMN email_type DROP NOT NULL;