-- Drop all versions of the function to clean up
DROP FUNCTION IF EXISTS public.append_nordiscript_text(text, uuid);
DROP FUNCTION IF EXISTS public.append_nordiscript_text(text, text);

-- Recreate with correct signature and column name
CREATE OR REPLACE FUNCTION public.append_nordiscript_text(new_content text, row_id text)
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
  WHERE id = row_id::uuid;
END;
$$;