-- Allow users to update read_at on their own email_logs
CREATE POLICY "Users can update read_at on own emails"
ON public.email_logs
FOR UPDATE
TO authenticated
USING (profile_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid()))
WITH CHECK (profile_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid()));