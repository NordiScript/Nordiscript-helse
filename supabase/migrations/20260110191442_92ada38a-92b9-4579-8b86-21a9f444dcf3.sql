-- Drop the problematic policy that references auth.users
DROP POLICY IF EXISTS "Users can view their own emails" ON email_logs;

-- Create a fixed policy that uses profiles table instead
CREATE POLICY "Users can view their own emails" 
ON email_logs 
FOR SELECT 
USING (
  profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  OR to_email IN (SELECT email FROM profiles WHERE user_id = auth.uid())
  OR from_email IN (SELECT email FROM profiles WHERE user_id = auth.uid())
);