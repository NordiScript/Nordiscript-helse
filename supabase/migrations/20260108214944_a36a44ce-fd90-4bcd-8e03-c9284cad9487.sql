-- Create table for organization documents/files
CREATE TABLE public.organization_documents (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL,
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint,
  file_type text,
  category text DEFAULT 'Generelt',
  description text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.organization_documents ENABLE ROW LEVEL SECURITY;

-- Super admins can do everything
CREATE POLICY "Super admins can manage all documents"
ON public.organization_documents
FOR ALL
USING (has_role(auth.uid(), 'super_admin'))
WITH CHECK (has_role(auth.uid(), 'super_admin'));

-- Admins can manage documents in their organization
CREATE POLICY "Admins can manage organization documents"
ON public.organization_documents
FOR ALL
USING (
  has_role(auth.uid(), 'admin') AND
  organization_id = get_user_organization_id(auth.uid())
)
WITH CHECK (
  has_role(auth.uid(), 'admin') AND
  organization_id = get_user_organization_id(auth.uid())
);

-- Users can view documents in their organization
CREATE POLICY "Users can view organization documents"
ON public.organization_documents
FOR SELECT
USING (organization_id = get_user_organization_id(auth.uid()));

-- Create index for faster lookups
CREATE INDEX idx_org_documents_org_id ON public.organization_documents(organization_id);
CREATE INDEX idx_org_documents_category ON public.organization_documents(category);

-- Create storage bucket for organization documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('organization-documents', 'organization-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for organization documents
CREATE POLICY "Super admins can manage all document files"
ON storage.objects
FOR ALL
USING (bucket_id = 'organization-documents' AND has_role(auth.uid(), 'super_admin'))
WITH CHECK (bucket_id = 'organization-documents' AND has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can upload document files to their org"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'organization-documents' AND 
  has_role(auth.uid(), 'admin') AND
  (storage.foldername(name))[1] = get_user_organization_id(auth.uid())::text
);

CREATE POLICY "Admins can view document files in their org"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'organization-documents' AND 
  has_role(auth.uid(), 'admin') AND
  (storage.foldername(name))[1] = get_user_organization_id(auth.uid())::text
);

CREATE POLICY "Users can view document files in their org"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'organization-documents' AND
  (storage.foldername(name))[1] = get_user_organization_id(auth.uid())::text
);