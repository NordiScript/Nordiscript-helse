-- Add additional columns to meeting_notes for Make.com integration
ALTER TABLE public.meeting_notes
ADD COLUMN IF NOT EXISTS speaker TEXT,
ADD COLUMN IF NOT EXISTS action_items TEXT,
ADD COLUMN IF NOT EXISTS decisions TEXT,
ADD COLUMN IF NOT EXISTS participants TEXT,
ADD COLUMN IF NOT EXISTS summary_alt TEXT,
ADD COLUMN IF NOT EXISTS meeting_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';