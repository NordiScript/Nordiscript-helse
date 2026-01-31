-- Create languages table for UI language options
CREATE TABLE public.languages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  native_name text NOT NULL,
  flag text NOT NULL DEFAULT '🌐',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;

-- Everyone can read active languages
CREATE POLICY "Anyone can view active languages"
ON public.languages
FOR SELECT
USING (is_active = true OR has_role(auth.uid(), 'super_admin'::app_role));

-- Only super admins can manage languages
CREATE POLICY "Super admins can manage languages"
ON public.languages
FOR ALL
USING (has_role(auth.uid(), 'super_admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

-- Insert default languages (Norwegian and English)
INSERT INTO public.languages (code, name, native_name, flag, is_active, sort_order)
VALUES 
  ('no', 'Norwegian', 'Norsk', '🇳🇴', true, 0),
  ('en', 'English', 'English', '🇬🇧', true, 1);

-- Add trigger for updated_at
CREATE TRIGGER update_languages_updated_at
BEFORE UPDATE ON public.languages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();