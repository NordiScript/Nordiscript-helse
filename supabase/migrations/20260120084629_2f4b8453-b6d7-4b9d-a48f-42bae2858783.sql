-- Drop the old version with wrong argument order
DROP FUNCTION IF EXISTS public.append_nordiscript_text(uuid, text);

-- Drop the current version so we can recreate with better logic
DROP FUNCTION IF EXISTS public.append_nordiscript_text(text, text);

-- Create a single function that handles Make.com callback
-- Make.com typically sends: row_id (session UUID) and new_content (text to append)
CREATE OR REPLACE FUNCTION public.append_nordiscript_text(row_id text, new_content text)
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
  
  -- Log for debugging
  RAISE NOTICE 'append_nordiscript_text called: row_id=%, content_length=%', row_id, length(new_content);
END;
$$;