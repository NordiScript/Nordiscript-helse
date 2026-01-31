-- Drop and recreate the INSERT policy with proper role restriction
DROP POLICY IF EXISTS "Authenticated users can create teams" ON public.student_teams;

CREATE POLICY "Authenticated users can create teams"
ON public.student_teams
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);