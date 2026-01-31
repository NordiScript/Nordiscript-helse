-- Add channel field to ticket_messages for unified inbox
ALTER TABLE public.ticket_messages 
ADD COLUMN IF NOT EXISTS channel text NOT NULL DEFAULT 'chat';

-- Add email_log_id for linking to delivery status
ALTER TABLE public.ticket_messages 
ADD COLUMN IF NOT EXISTS email_log_id uuid REFERENCES public.email_logs(id);

-- Add constraint for valid channel values
ALTER TABLE public.ticket_messages 
ADD CONSTRAINT ticket_messages_channel_check 
CHECK (channel IN ('email', 'chat', 'phone', 'internal'));

-- Update existing messages: set internal notes to 'internal' channel, others to 'chat'
UPDATE public.ticket_messages 
SET channel = CASE 
  WHEN is_internal_note = true THEN 'internal'
  ELSE 'chat'
END;

-- Create index for efficient channel filtering
CREATE INDEX IF NOT EXISTS idx_ticket_messages_channel ON public.ticket_messages(channel);

-- Comment for documentation
COMMENT ON COLUMN public.ticket_messages.channel IS 'Communication channel: email, chat, phone, or internal';