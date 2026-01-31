-- Add mentions array column to student_team_chat for @mentions
ALTER TABLE public.student_team_chat 
ADD COLUMN IF NOT EXISTS mentions uuid[] DEFAULT '{}';

-- Create task read status table to track which task assignments user has seen
CREATE TABLE IF NOT EXISTS public.student_team_task_read_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  last_read_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id)
);

-- Create mention read status table to track which mentions user has seen
CREATE TABLE IF NOT EXISTS public.student_team_mention_read_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  last_read_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.student_team_task_read_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_mention_read_status ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for task read status
CREATE POLICY "Users can view their own task read status"
  ON public.student_team_task_read_status
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own task read status"
  ON public.student_team_task_read_status
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own task read status"
  ON public.student_team_task_read_status
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Create RLS policies for mention read status
CREATE POLICY "Users can view their own mention read status"
  ON public.student_team_mention_read_status
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own mention read status"
  ON public.student_team_mention_read_status
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own mention read status"
  ON public.student_team_mention_read_status
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_student_team_chat_mentions ON public.student_team_chat USING GIN (mentions);
CREATE INDEX IF NOT EXISTS idx_student_team_tasks_assigned_to ON public.student_team_tasks (assigned_to);
CREATE INDEX IF NOT EXISTS idx_student_team_tasks_created_at ON public.student_team_tasks (created_at DESC);