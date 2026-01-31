-- Update cleanup function to preserve metadata but clear text content
CREATE OR REPLACE FUNCTION public.cleanup_old_transcription_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Clear transcription content but keep the row for audit trail
  UPDATE public."Transcriptions"
  SET content = NULL
  WHERE created_at < NOW() - INTERVAL '2 hours'
  AND content IS NOT NULL;
  
  -- Clear text fields from consultation_sessions but keep session metadata
  UPDATE public.consultation_sessions
  SET transcription = NULL,
      summary = NULL,
      final_notes = NULL
  WHERE updated_at < NOW() - INTERVAL '2 hours'
  AND (transcription IS NOT NULL OR summary IS NOT NULL OR final_notes IS NOT NULL);
END;
$$;