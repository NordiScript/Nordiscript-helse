-- Update specific category colors: Eksamen more red, Quiz/Øving darker, Ordliste pink, Anbefalt stronger purple
UPDATE student_event_categories SET color = '#C88A8A' WHERE name = 'Eksamen' AND is_system = true;
UPDATE student_event_categories SET color = '#6A9A6A' WHERE name = 'Øving' AND is_system = true;
UPDATE student_event_categories SET color = '#6A9BBF' WHERE name = 'Quiz' AND is_system = true;
UPDATE student_event_categories SET color = '#D4A0B0' WHERE name = 'Ordliste' AND is_system = true;
UPDATE student_event_categories SET color = '#8B7FB8' WHERE name = 'Anbefalt' AND is_system = true;

-- Update the init function with adjusted colors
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
      (p_user_id, 'Eksamen', '#C88A8A', 'FileCheck', true, 2),
      (p_user_id, 'Innlevering', '#E8C87D', 'FileText', true, 3),
      (p_user_id, 'Lesing', '#9B8AA6', 'BookOpen', true, 4),
      (p_user_id, 'Øving', '#6A9A6A', 'PenTool', true, 5),
      (p_user_id, 'Flashcards', '#D4A5A5', 'Brain', true, 6),
      (p_user_id, 'Quiz', '#6A9BBF', 'HelpCircle', true, 7),
      (p_user_id, 'Notater', '#B5C99A', 'StickyNote', true, 8),
      (p_user_id, 'Ordliste', '#D4A0B0', 'BookMarked', true, 9),
      (p_user_id, 'Anbefalt', '#8B7FB8', 'Lightbulb', true, 10);
  END IF;
END;
$$;