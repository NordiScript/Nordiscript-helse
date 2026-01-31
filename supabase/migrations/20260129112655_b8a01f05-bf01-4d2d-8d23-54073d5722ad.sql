-- Temporarily allow unauthenticated users to create teams for testing
DROP POLICY IF EXISTS "Authenticated users can create teams" ON public.student_teams;

CREATE POLICY "Anyone can create teams (testing)"
ON public.student_teams
FOR INSERT
TO public
WITH CHECK (true);

-- Also need to allow reading teams
DROP POLICY IF EXISTS "Team members can view their teams" ON public.student_teams;

CREATE POLICY "Anyone can view teams (testing)"
ON public.student_teams
FOR SELECT
TO public
USING (true);

-- Allow adding team members
DROP POLICY IF EXISTS "Team admins can manage members" ON public.student_team_members;
DROP POLICY IF EXISTS "Members can view team members" ON public.student_team_members;

CREATE POLICY "Anyone can manage members (testing)"
ON public.student_team_members
FOR ALL
TO public
USING (true)
WITH CHECK (true);