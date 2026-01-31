-- Drop overly permissive testing policies
DROP POLICY IF EXISTS "Anyone can manage members (testing)" ON public.student_team_members;
DROP POLICY IF EXISTS "Anyone can manage team notes (testing)" ON public.student_team_notes;

-- student_team_members: Proper RLS policies
-- SELECT: Team members can view members of their teams
CREATE POLICY "Members can view team members"
ON public.student_team_members
FOR SELECT
TO authenticated
USING (is_team_member(auth.uid(), team_id));

-- INSERT: Only team admins can add members
CREATE POLICY "Admins can add team members"
ON public.student_team_members
FOR INSERT
TO authenticated
WITH CHECK (is_team_admin(auth.uid(), team_id));

-- UPDATE: Only team admins can update member roles
CREATE POLICY "Admins can update team members"
ON public.student_team_members
FOR UPDATE
TO authenticated
USING (is_team_admin(auth.uid(), team_id));

-- DELETE: Admins can remove members, or users can remove themselves
CREATE POLICY "Admins can remove members or self-remove"
ON public.student_team_members
FOR DELETE
TO authenticated
USING (is_team_admin(auth.uid(), team_id) OR user_id = auth.uid());

-- student_team_notes: Proper RLS policies
-- SELECT: Team members can view notes
CREATE POLICY "Members can view team notes"
ON public.student_team_notes
FOR SELECT
TO authenticated
USING (is_team_member(auth.uid(), team_id));

-- INSERT: Team members can create notes
CREATE POLICY "Members can create team notes"
ON public.student_team_notes
FOR INSERT
TO authenticated
WITH CHECK (is_team_member(auth.uid(), team_id) AND created_by = auth.uid());

-- UPDATE: Note creators or admins can update notes
CREATE POLICY "Creators or admins can update notes"
ON public.student_team_notes
FOR UPDATE
TO authenticated
USING (created_by = auth.uid() OR is_team_admin(auth.uid(), team_id));

-- DELETE: Note creators or admins can delete notes
CREATE POLICY "Creators or admins can delete notes"
ON public.student_team_notes
FOR DELETE
TO authenticated
USING (created_by = auth.uid() OR is_team_admin(auth.uid(), team_id));