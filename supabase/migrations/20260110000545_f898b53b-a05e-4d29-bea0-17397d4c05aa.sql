-- Allow users to insert messages on their organization's tickets
CREATE POLICY "Users can reply to their organization tickets"
ON public.ticket_messages
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM support_tickets st
    WHERE st.id = ticket_messages.ticket_id
    AND st.organization_id = get_user_organization_id(auth.uid())
  )
  AND sender_type = 'customer'
  AND is_internal_note = false
);