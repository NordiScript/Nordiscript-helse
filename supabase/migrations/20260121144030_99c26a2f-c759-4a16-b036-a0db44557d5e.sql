-- Add title column to consultation_sessions
ALTER TABLE public.consultation_sessions
ADD COLUMN title text;