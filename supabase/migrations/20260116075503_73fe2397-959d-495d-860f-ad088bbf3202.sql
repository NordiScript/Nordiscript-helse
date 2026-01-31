-- Create a combined cleanup function that handles all cleanup tasks
CREATE OR REPLACE FUNCTION public.run_scheduled_cleanup()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  email_count integer;
BEGIN
  -- Run transcription data cleanup
  PERFORM cleanup_old_transcription_data();
  
  -- Run email logs cleanup and get count
  SELECT cleanup_old_email_logs() INTO email_count;
  
  RETURN jsonb_build_object(
    'success', true,
    'email_logs_deleted', email_count,
    'executed_at', now()
  );
END;
$function$;