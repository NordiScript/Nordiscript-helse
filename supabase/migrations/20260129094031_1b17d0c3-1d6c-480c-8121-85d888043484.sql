-- =============================================
-- STUDENT TEAMS - Core Tables
-- =============================================

-- Team role enum
CREATE TYPE public.student_team_role AS ENUM ('admin', 'member');

-- Teams table
CREATE TABLE public.student_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  avatar_url TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Team members (many-to-many with roles)
CREATE TABLE public.student_team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role student_team_role NOT NULL DEFAULT 'member',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id)
);

-- Team invitations (for email invites)
CREATE TABLE public.student_team_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'cancelled')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, email)
);

-- Team chat messages
CREATE TABLE public.student_team_chat (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Team shared documents (PDFs)
CREATE TABLE public.student_team_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.student_teams(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT,
  file_type TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================
-- Helper Functions
-- =============================================

-- Check if user is member of team
CREATE OR REPLACE FUNCTION public.is_team_member(_user_id UUID, _team_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE user_id = _user_id AND team_id = _team_id
  )
$$;

-- Check if user is admin of team
CREATE OR REPLACE FUNCTION public.is_team_admin(_user_id UUID, _team_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.student_team_members
    WHERE user_id = _user_id AND team_id = _team_id AND role = 'admin'
  )
$$;

-- =============================================
-- Enable RLS
-- =============================================

ALTER TABLE public.student_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_chat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_team_documents ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS Policies: student_teams
-- =============================================

-- Members can view their teams
CREATE POLICY "Members can view their teams"
ON public.student_teams FOR SELECT
USING (is_team_member(auth.uid(), id));

-- Any authenticated user can create a team
CREATE POLICY "Authenticated users can create teams"
ON public.student_teams FOR INSERT
WITH CHECK (auth.uid() = created_by);

-- Only admin can update team
CREATE POLICY "Admins can update their teams"
ON public.student_teams FOR UPDATE
USING (is_team_admin(auth.uid(), id));

-- Only admin can delete team
CREATE POLICY "Admins can delete their teams"
ON public.student_teams FOR DELETE
USING (is_team_admin(auth.uid(), id));

-- =============================================
-- RLS Policies: student_team_members
-- =============================================

-- Members can view team members
CREATE POLICY "Members can view team members"
ON public.student_team_members FOR SELECT
USING (is_team_member(auth.uid(), team_id));

-- Admins can add members
CREATE POLICY "Admins can add members"
ON public.student_team_members FOR INSERT
WITH CHECK (is_team_admin(auth.uid(), team_id) OR auth.uid() = user_id);

-- Admins can update member roles
CREATE POLICY "Admins can update members"
ON public.student_team_members FOR UPDATE
USING (is_team_admin(auth.uid(), team_id));

-- Admins can remove members, or members can leave
CREATE POLICY "Admins can remove members or self-leave"
ON public.student_team_members FOR DELETE
USING (is_team_admin(auth.uid(), team_id) OR auth.uid() = user_id);

-- =============================================
-- RLS Policies: student_team_invites
-- =============================================

-- Members can view invites for their teams
CREATE POLICY "Members can view team invites"
ON public.student_team_invites FOR SELECT
USING (is_team_member(auth.uid(), team_id));

-- Admins can create invites
CREATE POLICY "Admins can create invites"
ON public.student_team_invites FOR INSERT
WITH CHECK (is_team_admin(auth.uid(), team_id) AND auth.uid() = invited_by);

-- Admins can update invites (cancel)
CREATE POLICY "Admins can update invites"
ON public.student_team_invites FOR UPDATE
USING (is_team_admin(auth.uid(), team_id));

-- Admins can delete invites
CREATE POLICY "Admins can delete invites"
ON public.student_team_invites FOR DELETE
USING (is_team_admin(auth.uid(), team_id));

-- Service role for accepting invites
CREATE POLICY "Service role can manage invites"
ON public.student_team_invites FOR ALL
USING (auth.role() = 'service_role');

-- =============================================
-- RLS Policies: student_team_chat
-- =============================================

-- Members can view chat
CREATE POLICY "Members can view team chat"
ON public.student_team_chat FOR SELECT
USING (is_team_member(auth.uid(), team_id));

-- Members can send messages
CREATE POLICY "Members can send messages"
ON public.student_team_chat FOR INSERT
WITH CHECK (is_team_member(auth.uid(), team_id) AND auth.uid() = user_id);

-- Users can edit their own messages
CREATE POLICY "Users can edit own messages"
ON public.student_team_chat FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own messages, admins can delete any
CREATE POLICY "Users can delete own messages or admins any"
ON public.student_team_chat FOR DELETE
USING (auth.uid() = user_id OR is_team_admin(auth.uid(), team_id));

-- =============================================
-- RLS Policies: student_team_documents
-- =============================================

-- Members can view documents
CREATE POLICY "Members can view team documents"
ON public.student_team_documents FOR SELECT
USING (is_team_member(auth.uid(), team_id));

-- Members can upload documents
CREATE POLICY "Members can upload documents"
ON public.student_team_documents FOR INSERT
WITH CHECK (is_team_member(auth.uid(), team_id) AND auth.uid() = uploaded_by);

-- Uploader or admin can delete
CREATE POLICY "Uploader or admin can delete documents"
ON public.student_team_documents FOR DELETE
USING (auth.uid() = uploaded_by OR is_team_admin(auth.uid(), team_id));

-- =============================================
-- Indexes for performance
-- =============================================

CREATE INDEX idx_team_members_user ON public.student_team_members(user_id);
CREATE INDEX idx_team_members_team ON public.student_team_members(team_id);
CREATE INDEX idx_team_chat_team ON public.student_team_chat(team_id);
CREATE INDEX idx_team_chat_created ON public.student_team_chat(created_at DESC);
CREATE INDEX idx_team_documents_team ON public.student_team_documents(team_id);
CREATE INDEX idx_team_invites_email ON public.student_team_invites(email);
CREATE INDEX idx_team_invites_token ON public.student_team_invites(token);

-- =============================================
-- Trigger: Auto-add creator as admin
-- =============================================

CREATE OR REPLACE FUNCTION public.auto_add_team_creator()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.student_team_members (team_id, user_id, role)
  VALUES (NEW.id, NEW.created_by, 'admin');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_team_created
AFTER INSERT ON public.student_teams
FOR EACH ROW
EXECUTE FUNCTION public.auto_add_team_creator();

-- =============================================
-- Trigger: Update timestamps
-- =============================================

CREATE TRIGGER update_student_teams_updated_at
BEFORE UPDATE ON public.student_teams
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_student_team_chat_updated_at
BEFORE UPDATE ON public.student_team_chat
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- Enable Realtime for chat
-- =============================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.student_team_chat;
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_team_members;