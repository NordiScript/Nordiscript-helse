-- Drop the existing function with wrong column name
DROP FUNCTION IF EXISTS public.append_nordiscript_text(text, uuid);

-- Recreate with correct column name (transcription, not transcriptions)
CREATE OR REPLACE FUNCTION public.append_nordiscript_text(new_content text, row_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE student_sessions
  SET 
    transcription = COALESCE(transcription, '') || E'\n' || new_content,
    updated_at = now()
  WHERE id = row_id;
END;
$$;