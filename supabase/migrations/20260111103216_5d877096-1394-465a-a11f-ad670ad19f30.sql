
-- Create tickets for existing inbound emails that don't have a ticket
DO $$
DECLARE
  email_record RECORD;
  new_ticket_id uuid;
  ticket_num text;
BEGIN
  FOR email_record IN 
    SELECT * FROM email_logs 
    WHERE direction = 'inbound' AND ticket_id IS NULL
  LOOP
    -- Generate ticket number
    ticket_num := generate_ticket_number();
    
    -- Create the support ticket
    INSERT INTO support_tickets (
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
      COALESCE(email_record.subject, 'Ingen emne'),
      email_record.body_preview,
      email_record.from_email,
      email_record.from_name,
      email_record.organization_id,
      email_record.profile_id,
      'open',
      'normal'
    )
    RETURNING id INTO new_ticket_id;
    
    -- Update the email_log with the ticket_id
    UPDATE email_logs SET ticket_id = new_ticket_id WHERE id = email_record.id;
    
    -- Create the initial ticket message
    INSERT INTO ticket_messages (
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
      email_record.from_email,
      email_record.from_name,
      email_record.profile_id,
      COALESCE(email_record.body_preview, ''),
      'email',
      email_record.id
    );
  END LOOP;
END $$;
