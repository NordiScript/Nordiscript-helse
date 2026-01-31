-- Add SELECT policy for email_logs so users can read their own emails
CREATE POLICY "Users can view their own emails"
ON public.email_logs
FOR SELECT
USING (
  profile_id = auth.uid()
  OR to_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  OR from_email = (SELECT email FROM auth.users WHERE id = auth.uid())
);