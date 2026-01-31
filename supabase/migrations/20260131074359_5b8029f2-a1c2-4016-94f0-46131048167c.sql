-- Drop legacy B2B tables and related objects
-- These are not used in the student/orgadmin focused application

-- First drop shares tables (they have foreign keys to the main tables)
DROP TABLE IF EXISTS public.meeting_note_shares CASCADE;
DROP TABLE IF EXISTS public.business_session_shares CASCADE;

-- Drop main session tables
DROP TABLE IF EXISTS public.consultation_sessions CASCADE;
DROP TABLE IF EXISTS public.meeting_notes CASCADE;
DROP TABLE IF EXISTS public.business_sessions CASCADE;
DROP TABLE IF EXISTS public.field_sessions CASCADE;

-- Drop legacy append functions for these tables
DROP FUNCTION IF EXISTS public.append_business_transcription(text, text);
DROP FUNCTION IF EXISTS public.append_field_transcription(text, text);

-- Drop occupation_types table (legacy B2B persona system)
DROP TABLE IF EXISTS public.occupation_types CASCADE;

-- Drop persona_webhooks table (legacy B2B integrations)
DROP TABLE IF EXISTS public.persona_webhooks CASCADE;

-- Drop content_management table (legacy B2B content)
DROP TABLE IF EXISTS public.content_management CASCADE;