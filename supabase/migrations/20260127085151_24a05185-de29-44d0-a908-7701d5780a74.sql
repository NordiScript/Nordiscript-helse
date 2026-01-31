-- Create table for student event categories (both default and custom)
CREATE TABLE public.student_event_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  icon TEXT,
  is_system BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for student calendar events
CREATE TABLE public.student_calendar_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  category_id UUID REFERENCES public.student_event_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  is_all_day BOOLEAN DEFAULT false,
  is_recommendation BOOLEAN DEFAULT false,
  recommendation_type TEXT,
  session_id UUID REFERENCES public.student_sessions(id) ON DELETE CASCADE,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.student_event_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_calendar_events ENABLE ROW LEVEL SECURITY;

-- RLS policies for categories
CREATE POLICY "Users can view their own categories" 
ON public.student_event_categories 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own categories" 
ON public.student_event_categories 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own categories" 
ON public.student_event_categories 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own categories" 
ON public.student_event_categories 
FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for events
CREATE POLICY "Users can view their own events" 
ON public.student_calendar_events 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own events" 
ON public.student_calendar_events 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own events" 
ON public.student_calendar_events 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own events" 
ON public.student_calendar_events 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_student_calendar_events_user_time ON public.student_calendar_events(user_id, start_time);
CREATE INDEX idx_student_calendar_events_session ON public.student_calendar_events(session_id);
CREATE INDEX idx_student_event_categories_user ON public.student_event_categories(user_id);

-- Trigger for updated_at
CREATE TRIGGER update_student_event_categories_updated_at
BEFORE UPDATE ON public.student_event_categories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_student_calendar_events_updated_at
BEFORE UPDATE ON public.student_calendar_events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to initialize default categories for a user
CREATE OR REPLACE FUNCTION public.init_student_default_categories(p_user_id UUID)
RETURNS void AS $$
BEGIN
  -- Only insert if user has no categories yet
  IF NOT EXISTS (SELECT 1 FROM public.student_event_categories WHERE user_id = p_user_id) THEN
    INSERT INTO public.student_event_categories (user_id, name, color, icon, is_system, sort_order)
    VALUES
      -- Academic categories
      (p_user_id, 'Forelesning', '#3B82F6', 'GraduationCap', true, 1),
      (p_user_id, 'Eksamen', '#EF4444', 'FileCheck', true, 2),
      (p_user_id, 'Innlevering', '#F59E0B', 'FileText', true, 3),
      (p_user_id, 'Lesing', '#8B5CF6', 'BookOpen', true, 4),
      (p_user_id, 'Øving', '#10B981', 'PenTool', true, 5),
      -- App content types
      (p_user_id, 'Flashcards', '#EC4899', 'Brain', true, 6),
      (p_user_id, 'Quiz', '#06B6D4', 'HelpCircle', true, 7),
      (p_user_id, 'Notater', '#84CC16', 'StickyNote', true, 8),
      (p_user_id, 'Ordliste', '#F97316', 'BookMarked', true, 9),
      -- Recommendation placeholder
      (p_user_id, 'Anbefalt', '#A855F7', 'Lightbulb', true, 10);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;