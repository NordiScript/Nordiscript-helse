-- Remove student-specific columns from meeting_notes (now in student_sessions)
ALTER TABLE public.meeting_notes 
DROP COLUMN IF EXISTS lecture_notes,
DROP COLUMN IF EXISTS group_work,
DROP COLUMN IF EXISTS study_technique;