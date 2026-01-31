-- Create table for team notes (collaborative notes within a team)
CREATE TABLE public.student_team_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Uten tittel',
  content TEXT,
  created_by UUID NOT NULL,
  last_edited_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.student_team_notes ENABLE ROW LEVEL SECURITY;

-- Create policies (temporarily open for testing like other team tables)
CREATE POLICY "Anyone can manage team notes (testing)"
ON public.student_team_notes
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Create updated_at trigger
CREATE TRIGGER update_student_team_notes_updated_at
BEFORE UPDATE ON public.student_team_notes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster queries
CREATE INDEX idx_student_team_notes_team_id ON public.student_team_notes(team_id);
CREATE INDEX idx_student_team_notes_updated_at ON public.student_team_notes(updated_at DESC);