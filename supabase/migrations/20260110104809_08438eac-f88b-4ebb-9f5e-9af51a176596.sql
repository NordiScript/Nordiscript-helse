-- Enable full replica identity for realtime updates
ALTER TABLE public.meeting_notes REPLICA IDENTITY FULL;

-- Add meeting_notes to the realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.meeting_notes;