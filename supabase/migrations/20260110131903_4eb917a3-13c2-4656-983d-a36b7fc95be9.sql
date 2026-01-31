-- Create a table for sharing meeting notes within an organization
CREATE TABLE public.meeting_note_shares (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    meeting_note_id UUID NOT NULL REFERENCES public.meeting_notes(id) ON DELETE CASCADE,
    shared_with_user_id UUID NOT NULL,
    shared_by_user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add unique constraint to prevent duplicate shares
ALTER TABLE public.meeting_note_shares 
ADD CONSTRAINT unique_meeting_note_share UNIQUE (meeting_note_id, shared_with_user_id);

-- Enable Row Level Security
ALTER TABLE public.meeting_note_shares ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view shares for meeting notes they own or that are shared with them
CREATE POLICY "View meeting note shares"
ON public.meeting_note_shares
FOR SELECT
USING (
    shared_with_user_id = auth.uid()
    OR shared_by_user_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.meeting_notes mn
        WHERE mn.id = meeting_note_id AND mn.user_id = auth.uid()
    )
);

-- Policy: Only the meeting note owner can create shares
CREATE POLICY "Create meeting note shares"
ON public.meeting_note_shares
FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.meeting_notes mn
        WHERE mn.id = meeting_note_id AND mn.user_id = auth.uid()
    )
    AND shared_by_user_id = auth.uid()
);

-- Policy: Only the meeting note owner or the person who shared can delete shares
CREATE POLICY "Delete meeting note shares"
ON public.meeting_note_shares
FOR DELETE
USING (
    shared_by_user_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.meeting_notes mn
        WHERE mn.id = meeting_note_id AND mn.user_id = auth.uid()
    )
);

-- Create index for faster lookups
CREATE INDEX idx_meeting_note_shares_shared_with ON public.meeting_note_shares(shared_with_user_id);
CREATE INDEX idx_meeting_note_shares_meeting_note ON public.meeting_note_shares(meeting_note_id);