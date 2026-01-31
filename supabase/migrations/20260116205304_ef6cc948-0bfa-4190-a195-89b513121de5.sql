INSERT INTO languages (code, name, native_name, flag, is_active, sort_order)
VALUES 
  ('fr', 'French', 'Français', '🇫🇷', true, 4),
  ('de', 'German', 'Deutsch', '🇩🇪', true, 5),
  ('fi', 'Finnish', 'Suomi', '🇫🇮', true, 6),
  ('uk', 'Ukrainian', 'Українська', '🇺🇦', true, 7)
ON CONFLICT (code) DO UPDATE SET is_active = true;