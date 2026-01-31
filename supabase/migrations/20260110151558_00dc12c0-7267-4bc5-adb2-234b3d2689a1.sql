-- Add read_at column to email_logs for tracking read status
ALTER TABLE public.email_logs 
ADD COLUMN IF NOT EXISTS read_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Enable realtime for email_logs table
ALTER TABLE public.email_logs REPLICA IDENTITY FULL;

-- Add email_logs to realtime publication (if not already added)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'email_logs'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.email_logs;
  END IF;
END $$;