-- Fase 1.1: Legg til default_persona på organizations
-- Dette muliggjør at ansatte automatisk arver persona fra organisasjonen

-- Add default_persona column to organizations
ALTER TABLE public.organizations
ADD COLUMN IF NOT EXISTS default_persona TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.organizations.default_persona IS 'The default persona automatically assigned to new members of this organization (helse, student, field, business)';

-- Add check constraint to ensure valid persona values
ALTER TABLE public.organizations
ADD CONSTRAINT check_valid_default_persona 
CHECK (default_persona IS NULL OR default_persona IN ('helse', 'student', 'field', 'business'));

-- Fase 1.2: Oppdater handle_new_user trigger til å arve persona fra org
-- Hvis brukeren blir invitert til en org (via metadata), arv persona

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_organization_id uuid;
  v_org_persona text;
BEGIN
    -- Check if user was invited to an organization (set via signUp metadata)
    v_organization_id := (NEW.raw_user_meta_data ->> 'organization_id')::uuid;
    
    -- If invited to org, fetch the org's default persona
    IF v_organization_id IS NOT NULL THEN
      SELECT default_persona INTO v_org_persona
      FROM public.organizations
      WHERE id = v_organization_id;
    END IF;
    
    -- Create profile with inherited org and persona
    INSERT INTO public.profiles (user_id, full_name, email, organization_id, persona)
    VALUES (
      NEW.id, 
      NEW.raw_user_meta_data ->> 'full_name', 
      NEW.email,
      v_organization_id,
      v_org_persona
    );
    
    -- Assign default 'user' role
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user');
    
    RETURN NEW;
END;
$$;