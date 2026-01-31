-- =====================================================
-- ADD MISSING INDEXES FOR FOREIGN KEYS
-- Improves JOIN and RLS query performance
-- =====================================================

-- consultation_sessions
CREATE INDEX IF NOT EXISTS idx_consultation_sessions_organization_id 
ON public.consultation_sessions(organization_id);

CREATE INDEX IF NOT EXISTS idx_consultation_sessions_user_id 
ON public.consultation_sessions(user_id);

-- interactions
CREATE INDEX IF NOT EXISTS idx_interactions_created_by 
ON public.interactions(created_by);

CREATE INDEX IF NOT EXISTS idx_interactions_organization_id 
ON public.interactions(organization_id);

CREATE INDEX IF NOT EXISTS idx_interactions_profile_id 
ON public.interactions(profile_id);

-- invoices
CREATE INDEX IF NOT EXISTS idx_invoices_document_id 
ON public.invoices(document_id);

-- organizations
CREATE INDEX IF NOT EXISTS idx_organizations_account_manager_id 
ON public.organizations(account_manager_id);

CREATE INDEX IF NOT EXISTS idx_organizations_parent_id 
ON public.organizations(parent_id);

-- profiles
CREATE INDEX IF NOT EXISTS idx_profiles_organization_id 
ON public.profiles(organization_id);