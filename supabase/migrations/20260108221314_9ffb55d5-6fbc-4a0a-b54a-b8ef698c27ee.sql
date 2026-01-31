-- Add invoice_reference field to organizations table
ALTER TABLE public.organizations 
ADD COLUMN invoice_reference text;