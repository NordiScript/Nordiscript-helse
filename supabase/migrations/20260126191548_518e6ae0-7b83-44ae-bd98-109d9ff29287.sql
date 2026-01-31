-- Create table to track quiz attempt progress
CREATE TABLE public.student_quiz_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID NOT NULL REFERENCES public.student_sessions(id) ON DELETE CASCADE,
  last_attempted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  best_score INTEGER,
  total_questions INTEGER,
  attempts_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- One entry per user/session
  UNIQUE(user_id, session_id)
);

-- Enable Row Level Security
ALTER TABLE public.student_quiz_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own quiz progress" 
ON public.student_quiz_progress 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own quiz progress" 
ON public.student_quiz_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own quiz progress" 
ON public.student_quiz_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own quiz progress" 
ON public.student_quiz_progress 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create index for efficient lookups
CREATE INDEX idx_quiz_progress_user_session ON public.student_quiz_progress(user_id, session_id);
CREATE INDEX idx_quiz_progress_last_attempted ON public.student_quiz_progress(user_id, last_attempted_at DESC);