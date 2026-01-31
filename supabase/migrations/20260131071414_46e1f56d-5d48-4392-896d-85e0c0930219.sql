-- Drop the overly permissive testing policy
DROP POLICY IF EXISTS "Anyone can create teams (testing)" ON public.student_teams;
DROP POLICY IF EXISTS "Anyone can view teams (testing)" ON public.student_teams;

-- Create proper INSERT policy requiring authentication
CREATE POLICY "Authenticated users can create teams"
ON public.student_teams
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);

-- The existing SELECT policy "Members can view their teams" already handles proper access
-- No need for an additional SELECT policy