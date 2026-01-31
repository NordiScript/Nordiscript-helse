-- Add subject and theme columns to student_calendar_events
ALTER TABLE public.student_calendar_events
ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.student_subjects(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS theme_id UUID REFERENCES public.student_themes(id) ON DELETE SET NULL;

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_student_calendar_events_subject_id ON public.student_calendar_events(subject_id);
CREATE INDEX IF NOT EXISTS idx_student_calendar_events_theme_id ON public.student_calendar_events(theme_id);