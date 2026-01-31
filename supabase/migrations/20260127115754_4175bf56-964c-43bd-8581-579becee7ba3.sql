-- Create themes table for organizing notes within subjects
CREATE TABLE public.student_themes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  subject_id UUID NOT NULL REFERENCES public.student_subjects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#6366f1',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(subject_id, name)
);

-- Add theme_id to student_sessions
ALTER TABLE public.student_sessions 
ADD COLUMN theme_id UUID REFERENCES public.student_themes(id) ON DELETE SET NULL;

-- Enable RLS
ALTER TABLE public.student_themes ENABLE ROW LEVEL SECURITY;

-- RLS policies for themes
CREATE POLICY "Users can view their own themes"
ON public.student_themes FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own themes"
ON public.student_themes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own themes"
ON public.student_themes FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own themes"
ON public.student_themes FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_student_themes_updated_at
BEFORE UPDATE ON public.student_themes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();