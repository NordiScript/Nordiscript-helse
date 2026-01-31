-- Create storage bucket for audio recordings
INSERT INTO storage.buckets (id, name, public)
VALUES ('audio-recordings', 'audio-recordings', true);

-- Allow authenticated users to upload audio files
CREATE POLICY "Authenticated users can upload audio"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'audio-recordings');

-- Allow public read access to audio files
CREATE POLICY "Public read access for audio"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'audio-recordings');

-- Allow users to delete their own audio files
CREATE POLICY "Users can delete own audio"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'audio-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);