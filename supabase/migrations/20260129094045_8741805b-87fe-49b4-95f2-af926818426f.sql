-- Create storage bucket for team documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-team-documents', 'student-team-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for team documents
CREATE POLICY "Team members can view team documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'student-team-documents'
  AND is_team_member(
    auth.uid(),
    (storage.foldername(name))[1]::uuid
  )
);

CREATE POLICY "Team members can upload to their team"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'student-team-documents'
  AND is_team_member(
    auth.uid(),
    (storage.foldername(name))[1]::uuid
  )
);

CREATE POLICY "Uploader or admin can delete team documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'student-team-documents'
  AND (
    auth.uid()::text = (storage.foldername(name))[2]
    OR is_team_admin(auth.uid(), (storage.foldername(name))[1]::uuid)
  )
);