-- Drop the problematic INSERT policy
DROP POLICY IF EXISTS "Users can create support tickets" ON public.support_tickets;

-- Create a new INSERT policy that doesn't access auth.users directly
CREATE POLICY "Users can create support tickets"
ON public.support_tickets
FOR INSERT
WITH CHECK (
  -- Allow if the profile_id matches the user's profile
  profile_id = (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  )
  OR
  -- Allow if the sender_email matches the user's email from profiles
  sender_email = (
    SELECT email FROM profiles WHERE user_id = auth.uid()
  )
  OR
  -- Allow admins and super_admins to create tickets
  has_role(auth.uid(), 'admin'::app_role)
  OR
  has_role(auth.uid(), 'super_admin'::app_role)
);