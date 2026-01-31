-- =============================================
-- STUDENT TEAM TASKS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS public.student_team_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMPTZ,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.student_team_tasks ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Members can view team tasks"
  ON public.student_team_tasks FOR SELECT
  USING (public.is_team_member(auth.uid(), team_id));

CREATE POLICY "Members can create tasks"
  ON public.student_team_tasks FOR INSERT
  WITH CHECK (public.is_team_member(auth.uid(), team_id) AND auth.uid() = created_by);

CREATE POLICY "Members can update tasks"
  ON public.student_team_tasks FOR UPDATE
  USING (public.is_team_member(auth.uid(), team_id));

CREATE POLICY "Creator or admin can delete tasks"
  ON public.student_team_tasks FOR DELETE
  USING (auth.uid() = created_by OR public.is_team_admin(auth.uid(), team_id));

-- Indexes
CREATE INDEX IF NOT EXISTS idx_student_team_tasks_team_id ON public.student_team_tasks(team_id);
CREATE INDEX IF NOT EXISTS idx_student_team_tasks_assigned_to ON public.student_team_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_student_team_tasks_status ON public.student_team_tasks(status);

-- Updated_at trigger
DROP TRIGGER IF EXISTS update_student_team_tasks_updated_at ON public.student_team_tasks;
CREATE TRIGGER update_student_team_tasks_updated_at
  BEFORE UPDATE ON public.student_team_tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_team_tasks;