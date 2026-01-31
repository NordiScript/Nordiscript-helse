
-- Remove the incorrect unique constraint that only allows one role per user
-- The correct constraint (user_id, role) is already in place
ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_user_id_key;
