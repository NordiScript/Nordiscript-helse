-- Quiz Battle System for Student Teams

-- Table: Quiz pool contributions (which sessions are included in team quiz pool)
CREATE TABLE public.student_team_quiz_pool (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.student_sessions(id) ON DELETE CASCADE,
  team_session_id UUID REFERENCES public.student_team_sessions(id) ON DELETE CASCADE,
  contributed_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT check_session_source CHECK (
    (session_id IS NOT NULL AND team_session_id IS NULL) OR 
    (session_id IS NULL AND team_session_id IS NOT NULL)
  ),
  UNIQUE(team_id, session_id),
  UNIQUE(team_id, team_session_id)
);

-- Table: Quiz battles
CREATE TABLE public.student_team_quiz_battles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('realtime', 'turn_based')),
  status TEXT NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'in_progress', 'completed', 'cancelled')),
  created_by UUID NOT NULL,
  question_count INTEGER NOT NULL DEFAULT 10,
  time_per_question INTEGER NOT NULL DEFAULT 15, -- seconds
  questions JSONB, -- Array of questions for this battle
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table: Battle participants
CREATE TABLE public.student_team_quiz_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  battle_id UUID NOT NULL REFERENCES public.student_team_quiz_battles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  streak_bonus INTEGER NOT NULL DEFAULT 0,
  current_streak INTEGER NOT NULL DEFAULT 0,
  max_streak INTEGER NOT NULL DEFAULT 0,
  answers JSONB DEFAULT '[]', -- Array of { question_index, answer, correct, time_ms }
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  UNIQUE(battle_id, user_id)
);

-- Table: Leaderboard (aggregated scores)
CREATE TABLE public.student_team_quiz_leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  total_score INTEGER NOT NULL DEFAULT 0,
  battles_played INTEGER NOT NULL DEFAULT 0,
  battles_won INTEGER NOT NULL DEFAULT 0,
  total_correct INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id)
);

-- Table: Achievements
CREATE TABLE public.student_team_quiz_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  achievement_type TEXT NOT NULL, -- 'first_win', 'streak_5', 'streak_10', 'perfect_game', 'quiz_master', etc.
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id, achievement_type)
);

-- Enable RLS
ALTER TABLE public.student_team_quiz_pool ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_quiz_battles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_quiz_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_quiz_leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_quiz_achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for quiz_pool
CREATE POLICY "Team members can view quiz pool"
  ON public.student_team_quiz_pool FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.student_team_members
      WHERE team_id = student_team_quiz_pool.team_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Members can contribute to quiz pool"
  ON public.student_team_quiz_pool FOR INSERT
  WITH CHECK (
    auth.uid() = contributed_by AND
    EXISTS (
      SELECT 1 FROM public.student_team_members
      WHERE team_id = student_team_quiz_pool.team_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Contributors can remove their contributions"
  ON public.student_team_quiz_pool FOR DELETE
  USING (auth.uid() = contributed_by);

-- RLS Policies for battles
CREATE POLICY "Team members can view battles"
  ON public.student_team_quiz_battles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.student_team_members
      WHERE team_id = student_team_quiz_battles.team_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Team members can create battles"
  ON public.student_team_quiz_battles FOR INSERT
  WITH CHECK (
    auth.uid() = created_by AND
    EXISTS (
      SELECT 1 FROM public.student_team_members
      WHERE team_id = student_team_quiz_battles.team_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Battle creators can update"
  ON public.student_team_quiz_battles FOR UPDATE
  USING (auth.uid() = created_by);

-- RLS Policies for participants
CREATE POLICY "Team members can view participants"
  ON public.student_team_quiz_participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.student_team_quiz_battles b
      JOIN public.student_team_members m ON m.team_id = b.team_id
      WHERE b.id = student_team_quiz_participants.battle_id
      AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join battles"
  ON public.student_team_quiz_participants FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.student_team_quiz_battles b
      JOIN public.student_team_members m ON m.team_id = b.team_id
      WHERE b.id = student_team_quiz_participants.battle_id
      AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "Participants can update own answers"
  ON public.student_team_quiz_participants FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for leaderboard
CREATE POLICY "Team members can view leaderboard"
  ON public.student_team_quiz_leaderboard FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.student_team_members
      WHERE team_id = student_team_quiz_leaderboard.team_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own leaderboard entry"
  ON public.student_team_quiz_leaderboard FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own leaderboard"
  ON public.student_team_quiz_leaderboard FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for achievements
CREATE POLICY "Team members can view achievements"
  ON public.student_team_quiz_achievements FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.student_team_members
      WHERE team_id = student_team_quiz_achievements.team_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can earn achievements"
  ON public.student_team_quiz_achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_quiz_pool_team ON public.student_team_quiz_pool(team_id);
CREATE INDEX idx_quiz_battles_team ON public.student_team_quiz_battles(team_id);
CREATE INDEX idx_quiz_battles_status ON public.student_team_quiz_battles(status);
CREATE INDEX idx_quiz_participants_battle ON public.student_team_quiz_participants(battle_id);
CREATE INDEX idx_quiz_leaderboard_team ON public.student_team_quiz_leaderboard(team_id);
CREATE INDEX idx_quiz_achievements_team ON public.student_team_quiz_achievements(team_id);

-- Trigger for updated_at
CREATE TRIGGER update_quiz_battles_updated_at
  BEFORE UPDATE ON public.student_team_quiz_battles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quiz_leaderboard_updated_at
  BEFORE UPDATE ON public.student_team_quiz_leaderboard
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();