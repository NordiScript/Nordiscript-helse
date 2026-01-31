-- Enable pg_cron extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

-- Grant usage to postgres role
GRANT USAGE ON SCHEMA cron TO postgres;

-- Schedule cleanup to run every hour at minute 0
SELECT cron.schedule(
  'cleanup-transcription-data',    -- job name
  '0 * * * *',                      -- every hour at :00
  'SELECT public.cleanup_old_transcription_data()'
);