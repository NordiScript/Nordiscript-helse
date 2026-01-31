-- Add is_important column to student_calendar_events
ALTER TABLE public.student_calendar_events
ADD COLUMN is_important BOOLEAN DEFAULT false;

-- Create index for efficient filtering of important events
CREATE INDEX idx_student_calendar_events_important 
ON public.student_calendar_events(user_id, is_important, start_time)
WHERE is_important = true;