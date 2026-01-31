-- Allow users to insert their own support tickets
CREATE POLICY "Users can create support tickets"
ON public.support_tickets
FOR INSERT
TO authenticated
WITH CHECK (
  sender_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  OR profile_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);