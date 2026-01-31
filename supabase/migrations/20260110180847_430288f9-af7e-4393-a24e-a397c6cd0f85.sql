-- Enable pg_net extension for HTTP requests from database
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Schedule daily cleanup at 3:00 AM UTC using pg_cron
SELECT cron.schedule(
  'cleanup-old-email-logs-daily',
  '0 3 * * *',
  $$
  SELECT net.http_post(
    url := 'https://wwlcaeeubhqokcizmetr.supabase.co/functions/v1/cleanup-email-logs',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3bGNhZWV1Ymhxb2tjaXptZXRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcyNjcxMzEsImV4cCI6MjA4Mjg0MzEzMX0.w8SehzF5lKNAGcvlw-OzZlJ0lzeQ-I37ZwnJYdMmmZc"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);