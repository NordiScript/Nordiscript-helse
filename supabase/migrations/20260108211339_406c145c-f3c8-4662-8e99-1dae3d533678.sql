-- Add customer_number column to organizations
ALTER TABLE public.organizations
ADD COLUMN customer_number text;

-- Create unique index for customer_number
CREATE UNIQUE INDEX idx_organizations_customer_number ON public.organizations(customer_number) WHERE customer_number IS NOT NULL;

-- Create function to generate next customer number
CREATE OR REPLACE FUNCTION public.generate_customer_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  next_number integer;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(customer_number FROM 3) AS integer)), 10000) + 1
  INTO next_number
  FROM organizations
  WHERE customer_number IS NOT NULL AND customer_number ~ '^K-[0-9]+$';
  
  RETURN 'K-' || next_number::text;
END;
$$;

-- Create trigger function to auto-set customer number
CREATE OR REPLACE FUNCTION public.set_customer_number()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.customer_number IS NULL THEN
    NEW.customer_number := generate_customer_number();
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger
CREATE TRIGGER trigger_set_customer_number
BEFORE INSERT ON public.organizations
FOR EACH ROW EXECUTE FUNCTION public.set_customer_number();

-- Backfill existing organizations with customer numbers
DO $$
DECLARE
  org_record RECORD;
  counter integer := 10001;
BEGIN
  FOR org_record IN 
    SELECT id FROM organizations 
    WHERE customer_number IS NULL 
    ORDER BY created_at ASC
  LOOP
    UPDATE organizations 
    SET customer_number = 'K-' || counter::text 
    WHERE id = org_record.id;
    counter := counter + 1;
  END LOOP;
END;
$$;