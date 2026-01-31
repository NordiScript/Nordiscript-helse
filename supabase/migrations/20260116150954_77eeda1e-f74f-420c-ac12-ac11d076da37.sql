-- Add Danish language to the languages table
INSERT INTO public.languages (code, name, native_name, flag, is_active, sort_order)
VALUES ('da', 'Danish', 'Dansk', '🇩🇰', true, 3)
ON CONFLICT (code) DO NOTHING;