INSERT INTO public.languages (code, name, native_name, flag, is_active, sort_order)
VALUES ('sv', 'Swedish', 'Svenska', '🇸🇪', true, 2)
ON CONFLICT (code) DO UPDATE SET is_active = true, updated_at = now();