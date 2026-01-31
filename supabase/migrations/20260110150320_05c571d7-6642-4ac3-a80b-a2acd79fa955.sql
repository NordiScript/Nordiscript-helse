-- Enable required extensions for cron jobs
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Grant usage on cron schema
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

-- Schedule the check-failed-emails function to run every hour
SELECT cron.schedule(
  'check-failed-emails-hourly',
  '0 * * * *', -- Run at the start of every hour
  $$
  SELECT
    net.http_post(
      url := 'https://wwlcaeeubhqokcizmetr.supabase.co/functions/v1/check-failed-emails',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3bGNhZWV1Ymhxb2tjaXptZXRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcyNjcxMzEsImV4cCI6MjA4Mjg0MzEzMX0.w8SehzF5lKNAGcvlw-OzZlJ0lzeQ-I37ZwnJYdMmmZc'
      ),
      body := jsonb_build_object(
        'hours', 1,
        'threshold', 3
      )
    ) AS request_id;
  $$
);