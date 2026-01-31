-- Create junction table to link personal documents to teams
CREATE TABLE public.student_team_document_shares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES public.student_session_documents(id) ON DELETE CASCADE,
  shared_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, document_id)
);

-- Enable RLS
ALTER TABLE public.student_team_document_shares ENABLE ROW LEVEL SECURITY;

-- Team members can view shared documents for their teams
CREATE POLICY "Team members can view shared documents"
ON public.student_team_document_shares
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE team_id = student_team_document_shares.team_id
    AND user_id = auth.uid()
  )
);

-- Users can share their own documents
CREATE POLICY "Users can share their own documents"
ON public.student_team_document_shares
FOR INSERT
WITH CHECK (
  shared_by = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.student_session_documents
    WHERE id = document_id AND user_id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE team_id = student_team_document_shares.team_id
    AND user_id = auth.uid()
  )
);

-- Users can remove their own shares, or admins can remove any
CREATE POLICY "Users can remove their own shares or admins can remove any"
ON public.student_team_document_shares
FOR DELETE
USING (
  shared_by = auth.uid()
  OR EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE team_id = student_team_document_shares.team_id
    AND user_id = auth.uid()
    AND role = 'admin'
  )
);

-- Add index for performance
CREATE INDEX idx_team_document_shares_team_id ON public.student_team_document_shares(team_id);
CREATE INDEX idx_team_document_shares_document_id ON public.student_team_document_shares(document_id);
CREATE INDEX idx_team_document_shares_shared_by ON public.student_team_document_shares(shared_by);