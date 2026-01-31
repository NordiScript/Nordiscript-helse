-- Update study tools (Flashcards, Quiz, Notater, Ordliste) to green shades
-- Update Øving to rose pink
UPDATE student_event_categories SET color = '#D4A0B0' WHERE name = 'Øving' AND is_system = true;
UPDATE student_event_categories SET color = '#7CB4A0' WHERE name = 'Flashcards' AND is_system = true;
UPDATE student_event_categories SET color = '#6A9A6A' WHERE name = 'Quiz' AND is_system = true;
UPDATE student_event_categories SET color = '#B5C99A' WHERE name = 'Notater' AND is_system = true;
UPDATE student_event_categories SET color = '#9AAF7C' WHERE name = 'Ordliste' AND is_system = true;

-- Update the init function
CREATE OR REPLACE FUNCTION init_student_default_categories(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM student_event_categories WHERE user_id = p_user_id) THEN
    INSERT INTO student_event_categories (user_id, name, color, icon, is_system, sort_order) VALUES
      (p_user_id, 'Forelesning', '#7CB4B8', 'GraduationCap', true, 1),
      (p_user_id, 'Eksamen', '#C47070', 'FileCheck', true, 2),
      (p_user_id, 'Innlevering', '#E8C87D', 'FileText', true, 3),
      (p_user_id, 'Lesing', '#9B8AA6', 'BookOpen', true, 4),
      (p_user_id, 'Øving', '#D4A0B0', 'PenTool', true, 5),
      (p_user_id, 'Flashcards', '#7CB4A0', 'Brain', true, 6),
      (p_user_id, 'Quiz', '#6A9A6A', 'HelpCircle', true, 7),
      (p_user_id, 'Notater', '#B5C99A', 'StickyNote', true, 8),
      (p_user_id, 'Ordliste', '#9AAF7C', 'BookMarked', true, 9),
      (p_user_id, 'Anbefalt', '#8B7FB8', 'Lightbulb', true, 10);
  END IF;
END;
$$;