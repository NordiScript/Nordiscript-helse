-- Add flashcards column to student_sessions table
-- Using JSONB to store array of flashcard objects with id, front, back
ALTER TABLE public.student_sessions
ADD COLUMN flashcards jsonb DEFAULT NULL;