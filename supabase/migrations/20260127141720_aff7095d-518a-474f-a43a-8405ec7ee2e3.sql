-- Add note_type column to student_sessions for categorizing notes (lecture, manual, etc.)
ALTER TABLE public.student_sessions 
ADD COLUMN IF NOT EXISTS note_type TEXT DEFAULT 'lecture';

-- Add comment for documentation
COMMENT ON COLUMN public.student_sessions.note_type IS 'Type of note: lecture (transcription), manual (hand-written), or other custom types';