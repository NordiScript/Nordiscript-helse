-- Create dedicated student_sessions table
CREATE TABLE public.student_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  organization_id UUID REFERENCES public.organizations(id),
  session_id UUID DEFAULT gen_random_uuid(),
  title TEXT,
  status TEXT DEFAULT 'draft',
  target_language TEXT DEFAULT 'no',
  
  -- Transcription from Deepgram
  transcription TEXT,
  speaker TEXT,
  
  -- AI-generated content
  lecture_notes TEXT,
  group_work TEXT,
  study_technique TEXT,
  
  -- Session metadata
  duration_seconds INTEGER,
  is_completed BOOLEAN DEFAULT false,
  session_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add comments for documentation
COMMENT ON TABLE public.student_sessions IS 'Student persona: Lecture recording sessions';
COMMENT ON COLUMN public.student_sessions.lecture_notes IS 'AI-generated structured lecture notes';
COMMENT ON COLUMN public.student_sessions.group_work IS 'AI-generated group work suggestions';
COMMENT ON COLUMN public.student_sessions.study_technique IS 'AI-generated study technique tips';

-- Enable RLS
ALTER TABLE public.student_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own sessions
CREATE POLICY "Users can view their own student sessions"
  ON public.student_sessions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own student sessions"
  ON public.student_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own student sessions"
  ON public.student_sessions
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own student sessions"
  ON public.student_sessions
  FOR DELETE
  USING (auth.uid() = user_id);

-- Super admins can access all
CREATE POLICY "Super admins can access all student sessions"
  ON public.student_sessions
  FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'));

-- Service role for edge functions (Make.com writes)
CREATE POLICY "Service role can manage student sessions"
  ON public.student_sessions
  FOR ALL
  USING (auth.role() = 'service_role');

-- Add updated_at trigger
CREATE TRIGGER update_student_sessions_updated_at
  BEFORE UPDATE ON public.student_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add index for faster lookups
CREATE INDEX idx_student_sessions_user_id ON public.student_sessions(user_id);
CREATE INDEX idx_student_sessions_session_id ON public.student_sessions(session_id);