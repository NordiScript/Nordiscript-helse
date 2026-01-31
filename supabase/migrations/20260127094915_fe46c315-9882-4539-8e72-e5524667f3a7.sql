-- Update Flashcards to a softer green that matches the other greens
UPDATE student_event_categories SET color = '#8AAF8A' WHERE name = 'Flashcards' AND is_system = true;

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
      (p_user_id, 'Flashcards', '#8AAF8A', 'Brain', true, 6),
      (p_user_id, 'Quiz', '#6A9A6A', 'HelpCircle', true, 7),
      (p_user_id, 'Notater', '#B5C99A', 'StickyNote', true, 8),
      (p_user_id, 'Ordliste', '#9AAF7C', 'BookMarked', true, 9),
      (p_user_id, 'Anbefalt', '#8B7FB8', 'Lightbulb', true, 10);
  END IF;
END;
$$;