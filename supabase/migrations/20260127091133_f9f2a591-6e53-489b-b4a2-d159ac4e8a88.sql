-- Step 1: Create tables first without cross-references in policies

-- Create business_sessions table for all business personas
CREATE TABLE public.business_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  organization_id uuid REFERENCES public.organizations(id),
  session_id text,
  session_date timestamp with time zone DEFAULT now(),
  title text,
  transcription text,
  summary text,
  summary_alt text,
  action_items text,
  decisions text,
  participants text,
  speaker text,
  target_language text DEFAULT 'no',
  duration_seconds integer,
  is_completed boolean DEFAULT false,
  status text DEFAULT 'draft',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.business_sessions ENABLE ROW LEVEL SECURITY;

-- Create business_session_shares table for sharing functionality
CREATE TABLE public.business_session_shares (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  business_session_id uuid NOT NULL REFERENCES public.business_sessions(id) ON DELETE CASCADE,
  shared_by_user_id uuid NOT NULL,
  shared_with_user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(business_session_id, shared_with_user_id)
);

-- Enable RLS on shares
ALTER TABLE public.business_session_shares ENABLE ROW LEVEL SECURITY;

-- Now create policies (both tables exist)

-- RLS Policies for business_sessions
CREATE POLICY "Users can create their own business sessions"
  ON public.business_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own business sessions"
  ON public.business_sessions
  FOR SELECT
  USING (
    auth.uid() = user_id 
    OR organization_id IN (
      SELECT organization_id FROM profiles WHERE user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM business_session_shares 
      WHERE business_session_id = business_sessions.id 
      AND shared_with_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own business sessions"
  ON public.business_sessions
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own business sessions"
  ON public.business_sessions
  FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage business sessions"
  ON public.business_sessions
  FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "Super admins can access all business sessions"
  ON public.business_sessions
  FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role));

-- RLS for business_session_shares
CREATE POLICY "Create business session shares"
  ON public.business_session_shares
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM business_sessions bs
      WHERE bs.id = business_session_shares.business_session_id
      AND bs.user_id = auth.uid()
    )
    AND shared_by_user_id = auth.uid()
  );

CREATE POLICY "View business session shares"
  ON public.business_session_shares
  FOR SELECT
  USING (
    shared_with_user_id = auth.uid()
    OR shared_by_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM business_sessions bs
      WHERE bs.id = business_session_shares.business_session_id
      AND bs.user_id = auth.uid()
    )
  );

CREATE POLICY "Delete business session shares"
  ON public.business_session_shares
  FOR DELETE
  USING (
    shared_by_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM business_sessions bs
      WHERE bs.id = business_session_shares.business_session_id
      AND bs.user_id = auth.uid()
    )
  );

-- Create updated_at trigger
CREATE TRIGGER update_business_sessions_updated_at
  BEFORE UPDATE ON public.business_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create append function for business sessions
CREATE OR REPLACE FUNCTION public.append_business_transcription(row_id text, new_content text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE business_sessions
  SET 
    transcription = COALESCE(transcription, '') || E'\n' || new_content,
    updated_at = now()
  WHERE id = row_id::uuid;
  
  RAISE NOTICE 'append_business_transcription called: row_id=%, content_length=%', row_id, length(new_content);
END;
$function$;

-- Add indexes for common queries
CREATE INDEX idx_business_sessions_user_id ON public.business_sessions(user_id);
CREATE INDEX idx_business_sessions_session_id ON public.business_sessions(session_id);
CREATE INDEX idx_business_sessions_organization_id ON public.business_sessions(organization_id);
CREATE INDEX idx_business_sessions_created_at ON public.business_sessions(created_at DESC);

-- Add comments
COMMENT ON TABLE public.business_sessions IS 
'Session storage for all business personas (realtor, plumber, construction, etc.). 
Separate from meeting_notes (health) and other persona-specific tables.
Retention: Infinite (no cleanup).';

COMMENT ON TABLE public.business_session_shares IS 
'Sharing functionality for business_sessions, allowing users to share sessions with colleagues.';