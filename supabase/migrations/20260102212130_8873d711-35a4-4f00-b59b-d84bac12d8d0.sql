-- Ensure REPLICA IDENTITY FULL is set for complete row data in realtime
ALTER TABLE public."Transcriptions" REPLICA IDENTITY FULL;