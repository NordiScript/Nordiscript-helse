
-- Create a function to automatically create a ticket when an inbound email is inserted
CREATE OR REPLACE FUNCTION public.create_ticket_from_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  new_ticket_id uuid;
  ticket_num text;
BEGIN
  -- Only process inbound emails that don't already have a ticket
  IF NEW.direction = 'inbound' AND NEW.ticket_id IS NULL THEN
    -- Generate ticket number
    ticket_num := generate_ticket_number();
    
    -- Create the support ticket
    INSERT INTO public.support_tickets (
      ticket_number,
      subject,
      content,
      sender_email,
      sender_name,
      organization_id,
      profile_id,
      status,
      priority
    )
    VALUES (
      ticket_num,
      COALESCE(NEW.subject, 'Ingen emne'),
      NEW.body_preview,
      NEW.from_email,
      NEW.from_name,
      NEW.organization_id,
      NEW.profile_id,
      'open',
      'normal'
    )
    RETURNING id INTO new_ticket_id;
    
    -- Update the email_log with the ticket_id
    NEW.ticket_id := new_ticket_id;
    
    -- Create the initial ticket message from the email
    INSERT INTO public.ticket_messages (
      ticket_id,
      sender_type,
      sender_email,
      sender_name,
      sender_id,
      message,
      channel,
      email_log_id
    )
    VALUES (
      new_ticket_id,
      'customer',
      NEW.from_email,
      NEW.from_name,
      NEW.profile_id,
      COALESCE(NEW.body_preview, ''),
      'email',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create the trigger on email_logs
DROP TRIGGER IF EXISTS create_ticket_on_email_insert ON public.email_logs;
CREATE TRIGGER create_ticket_on_email_insert
  BEFORE INSERT ON public.email_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.create_ticket_from_email();
