-- Remove orphaned Henriette profile (duplicate without user_id)
DELETE FROM profiles 
WHERE id = 'bc04499f-a159-41f0-bb83-e35a2863a384' 
AND user_id IS NULL;