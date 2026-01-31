-- Fix cleanup_old_transcription_data function with correct column names
CREATE OR REPLACE FUNCTION public.cleanup_old_transcription_data()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Clear transcription content from old Transcriptions table (legacy)
  UPDATE public."Transcriptions"
  SET content = NULL
  WHERE created_at < NOW() - INTERVAL '2 hours'
  AND content IS NOT NULL;
  
  -- Clear sensitive text fields from consultation_sessions but keep session metadata
  UPDATE public.consultation_sessions
  SET transcription = NULL,
      corrected_dialog = NULL,
      journal_note = NULL,
      patient_summary = NULL,
      patient_summary_alt = NULL,
      referral_note = NULL
  WHERE updated_at < NOW() - INTERVAL '2 hours'
  AND (
    transcription IS NOT NULL 
    OR corrected_dialog IS NOT NULL
    OR journal_note IS NOT NULL 
    OR patient_summary IS NOT NULL
    OR patient_summary_alt IS NOT NULL
    OR referral_note IS NOT NULL
  );
  
  -- Clear sensitive text fields from meeting_notes but keep session metadata
  UPDATE public.meeting_notes
  SET transcription = NULL,
      summary = NULL,
      summary_alt = NULL,
      action_items = NULL,
      decisions = NULL,
      participants = NULL
  WHERE updated_at < NOW() - INTERVAL '2 hours'
  AND (
    transcription IS NOT NULL 
    OR summary IS NOT NULL
    OR summary_alt IS NOT NULL
    OR action_items IS NOT NULL
    OR decisions IS NOT NULL
    OR participants IS NOT NULL
  );
END;
$function$;