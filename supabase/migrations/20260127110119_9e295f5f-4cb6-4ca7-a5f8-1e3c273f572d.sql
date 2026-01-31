-- Add subject_name column to student_sessions for categorizing notes by subject/course
ALTER TABLE public.student_sessions 
ADD COLUMN IF NOT EXISTS subject_name TEXT;

-- Create index for faster grouping by subject
CREATE INDEX IF NOT EXISTS idx_student_sessions_subject_name ON public.student_sessions(subject_name);

-- Add comment for documentation
COMMENT ON COLUMN public.student_sessions.subject_name IS 'User-defined subject/course name for organizing notes';