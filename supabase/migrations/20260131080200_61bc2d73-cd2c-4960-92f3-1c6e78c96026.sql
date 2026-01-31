
-- Add missing roles for Håkon and Henriette for full system access
-- Håkon
INSERT INTO user_roles (user_id, role) VALUES 
  ('2bff5907-587e-4188-ab08-b026fe89b715', 'admin'),
  ('2bff5907-587e-4188-ab08-b026fe89b715', 'user')
ON CONFLICT (user_id, role) DO NOTHING;

-- Henriette
INSERT INTO user_roles (user_id, role) VALUES 
  ('8ec52924-1d6d-4779-9cd2-76a72585015e', 'admin'),
  ('8ec52924-1d6d-4779-9cd2-76a72585015e', 'user')
ON CONFLICT (user_id, role) DO NOTHING;
