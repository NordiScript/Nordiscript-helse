-- Create content_management table for CMS
CREATE TABLE public.content_management (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  persona TEXT NOT NULL CHECK (persona IN ('helse', 'student', 'field', 'business')),
  section TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(persona, section)
);

-- Enable RLS
ALTER TABLE public.content_management ENABLE ROW LEVEL SECURITY;

-- Public read access for content
CREATE POLICY "Content is publicly readable" 
ON public.content_management 
FOR SELECT 
USING (true);

-- Only super_admins can modify content
CREATE POLICY "Super admins can manage content" 
ON public.content_management 
FOR ALL 
USING (public.has_role(auth.uid(), 'super_admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_content_management_updated_at
BEFORE UPDATE ON public.content_management
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create persona_webhooks table for Make.com webhook URLs
CREATE TABLE public.persona_webhooks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  persona TEXT NOT NULL UNIQUE CHECK (persona IN ('helse', 'student', 'field', 'business')),
  webhook_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.persona_webhooks ENABLE ROW LEVEL SECURITY;

-- Only super_admins can read/modify webhooks
CREATE POLICY "Super admins can manage webhooks" 
ON public.persona_webhooks 
FOR ALL 
USING (public.has_role(auth.uid(), 'super_admin'));

-- Trigger for updated_at
CREATE TRIGGER update_persona_webhooks_updated_at
BEFORE UPDATE ON public.persona_webhooks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert placeholder webhook rows for each persona
INSERT INTO public.persona_webhooks (persona, webhook_url) VALUES
('helse', NULL),
('student', NULL),
('field', NULL),
('business', NULL);

-- Insert initial content structure for each persona and section
INSERT INTO public.content_management (persona, section, content) VALUES
-- Helse
('helse', 'landing', '{"hero": {"title": "AI-drevet medisinsk diktering", "subtitle": "Frigjør mer tid til pasientene dine"}, "features": []}'),
('helse', 'bruksomraader', '{"title": "Bruksområder", "items": []}'),
('helse', 'abonnement', '{"title": "Velg din plan", "plans": []}'),
('helse', 'sikkerhet', '{"title": "Sikkerhet", "items": []}'),
-- Student
('student', 'landing', '{"hero": {"title": "AI-drevet notatføring for studenter", "subtitle": "Fokuser på forelesningen, la AI ta notatene"}, "features": []}'),
('student', 'bruksomraader', '{"title": "Bruksområder", "items": []}'),
('student', 'abonnement', '{"title": "Velg din plan", "plans": []}'),
('student', 'sikkerhet', '{"title": "Personvern", "items": []}'),
-- Field/Bygg
('field', 'landing', '{"hero": {"title": "AI-drevet dokumentasjon for felt", "subtitle": "Dokumenter arbeidet direkte fra byggeplassen"}, "features": []}'),
('field', 'bruksomraader', '{"title": "Bruksområder", "items": []}'),
('field', 'abonnement', '{"title": "Velg din plan", "plans": []}'),
('field', 'sikkerhet', '{"title": "Sikkerhet", "items": []}'),
-- Business
('business', 'landing', '{"hero": {"title": "AI-drevet møtenotering", "subtitle": "La AI ta notater mens du fokuserer på møtet"}, "features": []}'),
('business', 'bruksomraader', '{"title": "Bruksområder", "items": []}'),
('business', 'abonnement', '{"title": "Velg din plan", "plans": []}'),
('business', 'sikkerhet', '{"title": "Sikkerhet", "items": []}')