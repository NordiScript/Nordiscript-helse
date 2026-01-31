-- Drop the existing policy that allows all users to see all messages
DROP POLICY IF EXISTS "Users can view their organization ticket messages" ON ticket_messages;

-- Create new policy that hides internal notes from regular users
CREATE POLICY "Users can view their organization ticket messages (no internal notes)"
  ON ticket_messages FOR SELECT
  USING (
    (
      -- Must be in the same organization as the ticket
      EXISTS (
        SELECT 1 FROM support_tickets st
        WHERE st.id = ticket_messages.ticket_id
        AND st.organization_id = get_user_organization_id(auth.uid())
      )
    )
    AND (
      -- Either it's not an internal note, OR the user is admin/super_admin
      is_internal_note = false 
      OR has_role(auth.uid(), 'admin'::app_role) 
      OR has_role(auth.uid(), 'super_admin'::app_role)
    )
  );