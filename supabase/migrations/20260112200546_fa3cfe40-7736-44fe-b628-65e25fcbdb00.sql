-- Add occupation and persona columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS persona text CHECK (persona IN ('helse', 'student', 'field', 'business')),
ADD COLUMN IF NOT EXISTS occupation text;

-- Create an occupation types table for predefined occupations per persona
CREATE TABLE IF NOT EXISTS public.occupation_types (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  persona text NOT NULL CHECK (persona IN ('helse', 'student', 'field', 'business')),
  occupation_key text NOT NULL,
  display_name_no text NOT NULL,
  display_name_en text NOT NULL,
  ai_prompt_context text, -- Context for AI prompts
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(persona, occupation_key)
);

-- Enable RLS
ALTER TABLE public.occupation_types ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read occupation types
CREATE POLICY "Anyone can read occupation types"
ON public.occupation_types
FOR SELECT
USING (true);

-- Only super admins can manage occupation types
CREATE POLICY "Super admins can manage occupation types"
ON public.occupation_types
FOR ALL
USING (public.has_role(auth.uid(), 'super_admin'));

-- Insert predefined occupations for each persona
INSERT INTO public.occupation_types (persona, occupation_key, display_name_no, display_name_en, ai_prompt_context, sort_order) VALUES
-- Health occupations
('helse', 'doctor', 'Lege', 'Doctor', 'Medical professional providing clinical consultations. Generate SOAP-format clinical notes with medical terminology.', 1),
('helse', 'nurse', 'Sykepleier', 'Nurse', 'Nursing professional documenting patient care. Focus on nursing assessments and care plans.', 2),
('helse', 'physiotherapist', 'Fysioterapeut', 'Physiotherapist', 'Physical therapist documenting treatment sessions. Include functional assessments and exercise prescriptions.', 3),
('helse', 'psychologist', 'Psykolog', 'Psychologist', 'Mental health professional. Generate session notes with therapeutic observations and treatment progress.', 4),
('helse', 'dentist', 'Tannlege', 'Dentist', 'Dental professional. Include dental examination findings and treatment plans.', 5),
('helse', 'veterinarian', 'Veterinær', 'Veterinarian', 'Animal health professional. Document animal patient observations and treatments.', 6),
('helse', 'other_health', 'Annet helsepersonell', 'Other Healthcare', 'Healthcare professional. Generate appropriate clinical documentation.', 99),

-- Student occupations
('student', 'university_student', 'Universitetsstudent', 'University Student', 'University student recording lectures. Create structured study notes with key concepts and definitions.', 1),
('student', 'college_student', 'Høyskolestudent', 'College Student', 'College student. Generate practical study notes with examples and applications.', 2),
('student', 'phd_researcher', 'PhD-forsker', 'PhD Researcher', 'Doctoral researcher. Create detailed academic notes with citations and research implications.', 3),
('student', 'high_school', 'Videregående elev', 'High School Student', 'High school student. Create clear, accessible study notes with summaries.', 4),
('student', 'other_student', 'Annen student', 'Other Student', 'Student. Generate helpful study notes and summaries.', 99),

-- Field/Construction occupations
('field', 'site_inspector', 'Bygningsinspektør', 'Site Inspector', 'Building inspector conducting site inspections. Generate inspection reports with findings and compliance notes.', 1),
('field', 'plumber', 'Rørlegger', 'Plumber', 'Plumbing professional. Document installation work and maintenance observations.', 2),
('field', 'electrician', 'Elektriker', 'Electrician', 'Electrical professional. Generate safety-focused documentation with code compliance.', 3),
('field', 'carpenter', 'Snekker', 'Carpenter', 'Carpentry professional. Document construction progress and material specifications.', 4),
('field', 'engineer', 'Ingeniør', 'Engineer', 'Field engineer. Create technical documentation with measurements and specifications.', 5),
('field', 'project_manager', 'Prosjektleder', 'Project Manager', 'Construction project manager. Generate project status reports and action items.', 6),
('field', 'other_field', 'Annet feltarbeid', 'Other Field Work', 'Field professional. Generate appropriate work documentation.', 99),

-- Business occupations
('business', 'consultant', 'Konsulent', 'Consultant', 'Business consultant. Generate meeting notes with recommendations and next steps.', 1),
('business', 'sales', 'Salg', 'Sales', 'Sales professional. Create client meeting summaries with action items and follow-ups.', 2),
('business', 'manager', 'Leder', 'Manager', 'Team manager. Generate team meeting minutes with decisions and assignments.', 3),
('business', 'lawyer', 'Advokat', 'Lawyer', 'Legal professional. Create client consultation notes with legal considerations.', 4),
('business', 'accountant', 'Regnskapsfører', 'Accountant', 'Financial professional. Document client meetings with financial advice summary.', 5),
('business', 'hr', 'HR', 'Human Resources', 'HR professional. Generate interview notes and employee consultation summaries.', 6),
('business', 'other_business', 'Annen virksomhet', 'Other Business', 'Business professional. Generate appropriate meeting documentation.', 99)
ON CONFLICT (persona, occupation_key) DO NOTHING;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_persona ON public.profiles(persona);
CREATE INDEX IF NOT EXISTS idx_profiles_occupation ON public.profiles(occupation);
CREATE INDEX IF NOT EXISTS idx_occupation_types_persona ON public.occupation_types(persona);