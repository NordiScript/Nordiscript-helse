-- Add study_group column to student_sessions table
ALTER TABLE public.student_sessions
ADD COLUMN study_group text DEFAULT NULL;