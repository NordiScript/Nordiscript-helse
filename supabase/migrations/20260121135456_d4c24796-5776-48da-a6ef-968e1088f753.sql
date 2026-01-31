-- Create field_sessions table with same structure as student_sessions
CREATE TABLE public.field_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  organization_id uuid REFERENCES public.organizations(id),
  session_id uuid DEFAULT gen_random_uuid(),
  session_date timestamp with time zone DEFAULT now(),
  title text,
  status text DEFAULT 'draft',
  target_language text DEFAULT 'no',
  transcription text,
  speaker text,
  -- Field-specific summary fields
  inspection_report text,      -- Main inspection/befaring report
  findings text,               -- Key findings/funn
  recommendations text,        -- Recommendations/anbefalinger
  action_items text,           -- Action items/oppfølgingspunkter
  is_completed boolean DEFAULT false,
  duration_seconds integer,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.field_sessions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (same pattern as student_sessions)
CREATE POLICY "Users can view their own field sessions"
  ON public.field_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own field sessions"
  ON public.field_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own field sessions"
  ON public.field_sessions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own field sessions"
  ON public.field_sessions FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Super admins can access all field sessions"
  ON public.field_sessions FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Service role can manage field sessions"
  ON public.field_sessions FOR ALL
  USING (auth.role() = 'service_role');

-- Create trigger for updated_at
CREATE TRIGGER update_field_sessions_updated_at
  BEFORE UPDATE ON public.field_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create RPC function for appending transcription (same pattern as student)
CREATE OR REPLACE FUNCTION public.append_field_transcription(row_id text, new_content text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE field_sessions
  SET 
    transcription = COALESCE(transcription, '') || E'\n' || new_content,
    updated_at = now()
  WHERE id = row_id::uuid;
  
  RAISE NOTICE 'append_field_transcription called: row_id=%, content_length=%', row_id, length(new_content);
END;
$$;