-- Update existing category colors for all users
UPDATE student_event_categories SET color = '#3B82F6' WHERE name = 'Forelesning' AND is_system = true;
UPDATE student_event_categories SET color = '#B91C1C' WHERE name = 'Eksamen' AND is_system = true;
UPDATE student_event_categories SET color = '#F59E0B' WHERE name = 'Innlevering' AND is_system = true;
UPDATE student_event_categories SET color = '#6D28D9' WHERE name = 'Lesing' AND is_system = true;
UPDATE student_event_categories SET color = '#047857' WHERE name = 'Øving' AND is_system = true;
UPDATE student_event_categories SET color = '#BE185D' WHERE name = 'Flashcards' AND is_system = true;
UPDATE student_event_categories SET color = '#0E7490' WHERE name = 'Quiz' AND is_system = true;
UPDATE student_event_categories SET color = '#4D7C0F' WHERE name = 'Notater' AND is_system = true;
UPDATE student_event_categories SET color = '#EA580C' WHERE name = 'Ordliste' AND is_system = true;
UPDATE student_event_categories SET color = '#7C3AED' WHERE name = 'Anbefalt' AND is_system = true;