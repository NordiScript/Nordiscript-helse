-- Complete cleanup of test data with proper FK order

-- 1. Delete rating followups (references support_tickets)
DELETE FROM rating_followups;

-- 2. Delete ticket messages (references support_tickets)
DELETE FROM ticket_messages;

-- 3. Delete support tickets (references profiles)
DELETE FROM support_tickets;

-- 4. Delete audit logs (references profiles via user_id)
DELETE FROM audit_logs;

-- 5. Delete interactions (references profiles)
DELETE FROM interactions;

-- 6. Delete email logs (references profiles and organizations)
DELETE FROM email_logs;

-- 7. Delete student sessions (references organizations and users)
DELETE FROM student_sessions;

-- 8. Delete invoice lines first, then invoices
DELETE FROM invoice_lines;
DELETE FROM invoices;

-- 9. Delete organization documents
DELETE FROM organization_documents;

-- 10. Delete customer subscriptions
DELETE FROM customer_subscriptions;

-- 11. Delete customer price overrides
DELETE FROM customer_price_overrides;

-- 12. Delete organization plan pricing
DELETE FROM organization_plan_pricing;

-- 13. Delete enterprise pricing
DELETE FROM enterprise_pricing;

-- 14. Now delete profiles (except Håkon and Henriette)
DELETE FROM profiles 
WHERE user_id NOT IN (
  '2bff5907-587e-4188-ab08-b026fe89b715',
  '8ec52924-1d6d-4779-9cd2-76a72885015e'
);

-- 15. Unlink Håkon and Henriette from organizations
UPDATE profiles 
SET organization_id = NULL
WHERE user_id IN (
  '2bff5907-587e-4188-ab08-b026fe89b715',
  '8ec52924-1d6d-4779-9cd2-76a72885015e'
);

-- 16. Finally delete the organizations
DELETE FROM organizations;