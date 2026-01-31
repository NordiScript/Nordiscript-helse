-- Create student_team_sessions table for team transcription archives
CREATE TABLE public.student_team_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  created_by UUID NOT NULL,
  session_id UUID,
  title TEXT,
  subject_name TEXT,
  theme_id UUID REFERENCES public.student_themes(id) ON DELETE SET NULL,
  note_type TEXT,
  transcription TEXT,
  lecture_notes TEXT,
  group_work TEXT,
  study_group TEXT,
  study_technique TEXT,
  glossary TEXT,
  glossary_json JSONB,
  flashcards JSONB,
  quiz TEXT,
  duration_seconds INTEGER,
  target_language TEXT DEFAULT 'no',
  status TEXT DEFAULT 'draft',
  is_completed BOOLEAN DEFAULT false,
  session_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.student_team_sessions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies - team members can view team sessions
CREATE POLICY "Team members can view team sessions"
ON public.student_team_sessions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE student_team_members.team_id = student_team_sessions.team_id
    AND student_team_members.user_id = auth.uid()
  )
);

-- Team members can create sessions for their teams
CREATE POLICY "Team members can create team sessions"
ON public.student_team_sessions
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE student_team_members.team_id = student_team_sessions.team_id
    AND student_team_members.user_id = auth.uid()
  )
  AND created_by = auth.uid()
);

-- Only creator or team admin can update sessions
CREATE POLICY "Creators and admins can update team sessions"
ON public.student_team_sessions
FOR UPDATE
USING (
  created_by = auth.uid()
  OR EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE student_team_members.team_id = student_team_sessions.team_id
    AND student_team_members.user_id = auth.uid()
    AND student_team_members.role = 'admin'
  )
);

-- Only creator or team admin can delete sessions
CREATE POLICY "Creators and admins can delete team sessions"
ON public.student_team_sessions
FOR DELETE
USING (
  created_by = auth.uid()
  OR EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE student_team_members.team_id = student_team_sessions.team_id
    AND student_team_members.user_id = auth.uid()
    AND student_team_members.role = 'admin'
  )
);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_student_team_sessions_updated_at
BEFORE UPDATE ON public.student_team_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster team session lookups
CREATE INDEX idx_student_team_sessions_team_id ON public.student_team_sessions(team_id);
CREATE INDEX idx_student_team_sessions_created_by ON public.student_team_sessions(created_by);