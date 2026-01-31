-- Create table to track flashcard review progress
CREATE TABLE public.student_flashcard_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID NOT NULL REFERENCES public.student_sessions(id) ON DELETE CASCADE,
  card_index INTEGER NOT NULL,
  seen_count INTEGER NOT NULL DEFAULT 1,
  is_mastered BOOLEAN NOT NULL DEFAULT false,
  last_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Unique constraint to prevent duplicate entries per user/session/card
  UNIQUE(user_id, session_id, card_index)
);

-- Enable Row Level Security
ALTER TABLE public.student_flashcard_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own flashcard progress" 
ON public.student_flashcard_progress 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own flashcard progress" 
ON public.student_flashcard_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own flashcard progress" 
ON public.student_flashcard_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own flashcard progress" 
ON public.student_flashcard_progress 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create index for efficient lookups
CREATE INDEX idx_flashcard_progress_user_session ON public.student_flashcard_progress(user_id, session_id);
CREATE INDEX idx_flashcard_progress_last_seen ON public.student_flashcard_progress(user_id, last_seen_at DESC);