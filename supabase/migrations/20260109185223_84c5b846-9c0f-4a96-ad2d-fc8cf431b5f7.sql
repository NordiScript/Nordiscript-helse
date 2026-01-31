-- Add column for alternative language patient summary (Norwegian copy)
ALTER TABLE public.consultation_sessions 
ADD COLUMN IF NOT EXISTS patient_summary_alt text;