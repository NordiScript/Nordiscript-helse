-- Add quiz column to student_sessions for quiz content
ALTER TABLE public.student_sessions 
ADD COLUMN quiz text;