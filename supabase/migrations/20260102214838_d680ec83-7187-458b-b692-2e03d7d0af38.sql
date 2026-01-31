-- Ensure REPLICA IDENTITY FULL is set for consultation_sessions for complete row data in realtime
ALTER TABLE public.consultation_sessions REPLICA IDENTITY FULL;