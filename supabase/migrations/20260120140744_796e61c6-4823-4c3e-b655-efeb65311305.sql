-- Add glossary column to student_sessions table
ALTER TABLE public.student_sessions
ADD COLUMN glossary text;