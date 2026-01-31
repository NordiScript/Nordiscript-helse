-- Enable REPLICA IDENTITY FULL for complete row data
ALTER TABLE public."Transcriptions" REPLICA IDENTITY FULL;

-- Add table to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public."Transcriptions";