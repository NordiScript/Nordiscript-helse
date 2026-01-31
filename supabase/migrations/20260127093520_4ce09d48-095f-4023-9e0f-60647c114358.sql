-- Update existing category colors to modern pastel palette for all users
UPDATE student_event_categories SET color = '#7CB4B8' WHERE name = 'Forelesning' AND is_system = true;
UPDATE student_event_categories SET color = '#C9A9A6' WHERE name = 'Eksamen' AND is_system = true;
UPDATE student_event_categories SET color = '#E8C87D' WHERE name = 'Innlevering' AND is_system = true;
UPDATE student_event_categories SET color = '#9B8AA6' WHERE name = 'Lesing' AND is_system = true;
UPDATE student_event_categories SET color = '#8FB48F' WHERE name = 'Øving' AND is_system = true;
UPDATE student_event_categories SET color = '#D4A5A5' WHERE name = 'Flashcards' AND is_system = true;
UPDATE student_event_categories SET color = '#89B0D3' WHERE name = 'Quiz' AND is_system = true;
UPDATE student_event_categories SET color = '#B5C99A' WHERE name = 'Notater' AND is_system = true;
UPDATE student_event_categories SET color = '#D4B896' WHERE name = 'Ordliste' AND is_system = true;
UPDATE student_event_categories SET color = '#A8A4CE' WHERE name = 'Anbefalt' AND is_system = true;

-- Also update the init function for new users
CREATE OR REPLACE FUNCTION init_student_default_categories(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Only insert if user has no categories yet
  IF NOT EXISTS (SELECT 1 FROM student_event_categories WHERE user_id = p_user_id) THEN
    INSERT INTO student_event_categories (user_id, name, color, icon, is_system, sort_order) VALUES
      (p_user_id, 'Forelesning', '#7CB4B8', 'GraduationCap', true, 1),
      (p_user_id, 'Eksamen', '#C9A9A6', 'FileCheck', true, 2),
      (p_user_id, 'Innlevering', '#E8C87D', 'FileText', true, 3),
      (p_user_id, 'Lesing', '#9B8AA6', 'BookOpen', true, 4),
      (p_user_id, 'Øving', '#8FB48F', 'PenTool', true, 5),
      (p_user_id, 'Flashcards', '#D4A5A5', 'Brain', true, 6),
      (p_user_id, 'Quiz', '#89B0D3', 'HelpCircle', true, 7),
      (p_user_id, 'Notater', '#B5C99A', 'StickyNote', true, 8),
      (p_user_id, 'Ordliste', '#D4B896', 'BookMarked', true, 9),
      (p_user_id, 'Anbefalt', '#A8A4CE', 'Lightbulb', true, 10);
  END IF;
END;
$$;