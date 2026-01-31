-- Create table for chat message reactions
CREATE TABLE public.student_team_chat_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.student_team_chat(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id, emoji)
);

-- Enable RLS
ALTER TABLE public.student_team_chat_reactions ENABLE ROW LEVEL SECURITY;

-- Users can view reactions for messages in teams they're members of
CREATE POLICY "Team members can view reactions"
ON public.student_team_chat_reactions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.student_team_chat stc
    JOIN public.student_team_members stm ON stm.team_id = stc.team_id
    WHERE stc.id = message_id AND stm.user_id = auth.uid()
  )
);

-- Users can add reactions to messages in their teams
CREATE POLICY "Team members can add reactions"
ON public.student_team_chat_reactions
FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.student_team_chat stc
    JOIN public.student_team_members stm ON stm.team_id = stc.team_id
    WHERE stc.id = message_id AND stm.user_id = auth.uid()
  )
);

-- Users can remove their own reactions
CREATE POLICY "Users can remove own reactions"
ON public.student_team_chat_reactions
FOR DELETE
USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_chat_reactions_message_id ON public.student_team_chat_reactions(message_id);