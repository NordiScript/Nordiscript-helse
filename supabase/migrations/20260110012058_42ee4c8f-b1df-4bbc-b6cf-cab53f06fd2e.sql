-- Create language_package_settings table for global default price
CREATE TABLE public.language_package_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  default_price numeric NOT NULL DEFAULT 99,
  description text DEFAULT 'Språkpakke - tilleggsmodul for flerspråklig støtte',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Insert default settings row
INSERT INTO public.language_package_settings (default_price, description, is_active) 
VALUES (99, 'Språkpakke - tilleggsmodul for flerspråklig støtte', true);

-- Enable RLS on language_package_settings
ALTER TABLE public.language_package_settings ENABLE ROW LEVEL SECURITY;

-- Only super_admins can manage language package settings
CREATE POLICY "Select language package settings" 
ON public.language_package_settings 
FOR SELECT 
USING (true);

CREATE POLICY "Update language package settings" 
ON public.language_package_settings 
FOR UPDATE 
USING (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Insert language package settings" 
ON public.language_package_settings 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Delete language package settings" 
ON public.language_package_settings 
FOR DELETE 
USING (has_role(auth.uid(), 'super_admin'::app_role));

-- Add language package columns to organizations table
ALTER TABLE public.organizations
ADD COLUMN has_language_package boolean NOT NULL DEFAULT false,
ADD COLUMN language_package_custom_price numeric DEFAULT NULL,
ADD COLUMN language_package_use_custom_price boolean NOT NULL DEFAULT false;

-- Add comment for clarity
COMMENT ON COLUMN public.organizations.has_language_package IS 'Whether this organization has the language package add-on enabled';
COMMENT ON COLUMN public.organizations.language_package_custom_price IS 'Custom price for language package (null means use default from settings)';
COMMENT ON COLUMN public.organizations.language_package_use_custom_price IS 'Whether to use the custom price instead of the default';

-- Create trigger for updated_at on language_package_settings
CREATE TRIGGER update_language_package_settings_updated_at
BEFORE UPDATE ON public.language_package_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();