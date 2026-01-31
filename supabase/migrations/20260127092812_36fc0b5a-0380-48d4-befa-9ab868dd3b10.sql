-- Update the default category colors to be more distinct
CREATE OR REPLACE FUNCTION public.init_student_default_categories(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only insert if user has no categories yet
  IF NOT EXISTS (SELECT 1 FROM public.student_event_categories WHERE user_id = p_user_id) THEN
    INSERT INTO public.student_event_categories (user_id, name, color, icon, is_system, sort_order)
    VALUES
      -- Academic categories with distinct colors
      (p_user_id, 'Forelesning', '#3B82F6', 'GraduationCap', true, 1),  -- Blue
      (p_user_id, 'Eksamen', '#DC2626', 'FileCheck', true, 2),          -- Red (was EF4444)
      (p_user_id, 'Innlevering', '#F59E0B', 'FileText', true, 3),       -- Amber
      (p_user_id, 'Lesing', '#7C3AED', 'BookOpen', true, 4),            -- Purple (was 8B5CF6)
      (p_user_id, 'Øving', '#059669', 'PenTool', true, 5),              -- Emerald (was 10B981)
      -- App content types with distinct colors
      (p_user_id, 'Flashcards', '#DB2777', 'Brain', true, 6),           -- Pink (was EC4899)
      (p_user_id, 'Quiz', '#0891B2', 'HelpCircle', true, 7),            -- Cyan (was 06B6D4)
      (p_user_id, 'Notater', '#65A30D', 'StickyNote', true, 8),         -- Lime (was 84CC16)
      (p_user_id, 'Ordliste', '#EA580C', 'BookMarked', true, 9),        -- Orange (was F97316)
      -- Recommendation placeholder
      (p_user_id, 'Anbefalt', '#8B5CF6', 'Lightbulb', true, 10);        -- Violet
  END IF;
END;
$$;