-- Add is_completed column to track archived/completed consultations
ALTER TABLE public.consultation_sessions
ADD COLUMN is_completed boolean NOT NULL DEFAULT false;

-- Add index for filtering active/completed sessions
CREATE INDEX idx_consultation_sessions_is_completed ON public.consultation_sessions(is_completed);

-- Add index for filtering by session_date for 24-hour queries
CREATE INDEX idx_consultation_sessions_session_date ON public.consultation_sessions(session_date);