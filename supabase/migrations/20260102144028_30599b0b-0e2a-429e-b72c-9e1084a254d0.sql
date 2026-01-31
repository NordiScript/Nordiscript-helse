-- Create RLS policies for Transcriptions table
-- Users can only see transcriptions from their own sessions

CREATE POLICY "Users can view their own transcriptions"
ON public."Transcriptions"
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id
    AND cs.user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert transcriptions for their own sessions"
ON public."Transcriptions"
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id
    AND cs.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete their own transcriptions"
ON public."Transcriptions"
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id
    AND cs.user_id = auth.uid()
  )
);

-- Service role can insert transcriptions (for Make.com webhook)
CREATE POLICY "Service role can insert transcriptions"
ON public."Transcriptions"
FOR INSERT
WITH CHECK (auth.role() = 'service_role');

-- Enable pg_cron extension for scheduled cleanup
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

-- Create function to clean up old transcription data (older than 2 hours)
CREATE OR REPLACE FUNCTION public.cleanup_old_transcription_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Delete transcriptions older than 2 hours
  DELETE FROM public."Transcriptions"
  WHERE created_at < NOW() - INTERVAL '2 hours';
  
  -- Clear transcription text from consultation_sessions older than 2 hours
  UPDATE public.consultation_sessions
  SET transcription = NULL,
      summary = NULL,
      final_notes = NULL
  WHERE updated_at < NOW() - INTERVAL '2 hours'
  AND (transcription IS NOT NULL OR summary IS NOT NULL OR final_notes IS NOT NULL);
END;
$$;

-- Schedule cleanup to run every 15 minutes
SELECT cron.schedule(
  'cleanup-old-transcriptions',
  '*/15 * * * *',
  $$SELECT public.cleanup_old_transcription_data();$$
);