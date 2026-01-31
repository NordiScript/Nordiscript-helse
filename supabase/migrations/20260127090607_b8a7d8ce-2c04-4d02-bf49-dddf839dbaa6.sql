-- Update cleanup function with persona-specific retention policies
-- Student: Infinite (no cleanup)
-- Health (consultation_sessions, health-persona meeting_notes): 10 hours
-- Field: Infinite (no cleanup)  
-- Business: Infinite (no cleanup)

CREATE OR REPLACE FUNCTION public.cleanup_old_transcription_data()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Clear sensitive text fields from consultation_sessions (health persona only)
  -- Retention: 10 hours
  UPDATE public.consultation_sessions
  SET transcription = NULL,
      corrected_dialog = NULL,
      journal_note = NULL,
      patient_summary = NULL,
      patient_summary_alt = NULL,
      referral_note = NULL
  WHERE updated_at < NOW() - INTERVAL '10 hours'
  AND (
    transcription IS NOT NULL 
    OR corrected_dialog IS NOT NULL
    OR journal_note IS NOT NULL 
    OR patient_summary IS NOT NULL
    OR patient_summary_alt IS NOT NULL
    OR referral_note IS NOT NULL
  );
  
  -- Clear sensitive text fields from meeting_notes ONLY for health personas
  -- Business personas (realtor, construction, plumber, etc.) keep data indefinitely
  -- Retention: 10 hours for health personas only
  UPDATE public.meeting_notes mn
  SET transcription = NULL,
      summary = NULL,
      summary_alt = NULL,
      action_items = NULL,
      decisions = NULL,
      participants = NULL
  WHERE mn.updated_at < NOW() - INTERVAL '10 hours'
  AND (
    mn.transcription IS NOT NULL 
    OR mn.summary IS NOT NULL
    OR mn.summary_alt IS NOT NULL
    OR mn.action_items IS NOT NULL
    OR mn.decisions IS NOT NULL
    OR mn.participants IS NOT NULL
  )
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.user_id = mn.user_id
    AND p.persona IN ('doctor', 'chiropractor', 'psychologist', 'physiotherapist', 'veterinarian')
  );
  
  -- NOTE: The following tables are NOT cleaned up (infinite retention):
  -- - student_sessions (student persona)
  -- - field_sessions (field persona)
  -- - meeting_notes for business personas (realtor, construction, plumber, etc.)
END;
$function$;

-- Add comment documenting retention policies
COMMENT ON FUNCTION public.cleanup_old_transcription_data() IS 
'Persona-specific data retention:
- Student (student_sessions): Infinite
- Health (consultation_sessions, health meeting_notes): 10 hours
- Field (field_sessions): Infinite  
- Business (business meeting_notes): Infinite';