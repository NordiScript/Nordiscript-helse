-- Drop the OLD version with wrong column name and signature (row_id uuid, new_content text)
DROP FUNCTION IF EXISTS public.append_nordiscript_text(uuid, text);

-- Keep only the correct version (new_content text, row_id text)
-- which writes to 'transcription' column