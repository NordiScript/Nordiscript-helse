-- Add student-specific columns to meeting_notes table
ALTER TABLE public.meeting_notes 
ADD COLUMN IF NOT EXISTS lecture_notes TEXT,
ADD COLUMN IF NOT EXISTS group_work TEXT,
ADD COLUMN IF NOT EXISTS study_technique TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.meeting_notes.lecture_notes IS 'Student persona: AI-generated lecture notes';
COMMENT ON COLUMN public.meeting_notes.group_work IS 'Student persona: AI-generated group work suggestions';
COMMENT ON COLUMN public.meeting_notes.study_technique IS 'Student persona: AI-generated study techniques';