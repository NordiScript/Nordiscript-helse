-- =====================================================
-- CONSOLIDATE RLS POLICIES FOR PERFORMANCE
-- Maintains same security model, just combines policies
-- =====================================================

-- =====================================================
-- 1. TRANSCRIPTIONS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Service role can insert transcriptions" ON public."Transcriptions";
DROP POLICY IF EXISTS "Super admins can manage transcriptions" ON public."Transcriptions";
DROP POLICY IF EXISTS "Users can delete their own transcriptions" ON public."Transcriptions";
DROP POLICY IF EXISTS "Users can insert transcriptions for their own sessions" ON public."Transcriptions";
DROP POLICY IF EXISTS "Users can view their own transcriptions" ON public."Transcriptions";

-- Consolidated SELECT policy
CREATE POLICY "Select transcriptions"
ON public."Transcriptions" FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR EXISTS (
    SELECT 1 FROM consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id
    AND cs.user_id = (SELECT auth.uid())
  )
);

-- Consolidated INSERT policy
CREATE POLICY "Insert transcriptions"
ON public."Transcriptions" FOR INSERT
WITH CHECK (
  (SELECT auth.role()) = 'service_role'
  OR has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR EXISTS (
    SELECT 1 FROM consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id
    AND cs.user_id = (SELECT auth.uid())
  )
);

-- Consolidated UPDATE policy (super admins only based on original ALL policy)
CREATE POLICY "Update transcriptions"
ON public."Transcriptions" FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
);

-- Consolidated DELETE policy
CREATE POLICY "Delete transcriptions"
ON public."Transcriptions" FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR EXISTS (
    SELECT 1 FROM consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id
    AND cs.user_id = (SELECT auth.uid())
  )
);

-- =====================================================
-- 2. AUDIT_LOGS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Admins can view organization audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Super admins can insert audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Super admins can view all audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Users can insert their own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.audit_logs;

-- Consolidated SELECT policy
CREATE POLICY "Select audit logs"
ON public.audit_logs FOR SELECT
USING (
  -- Super admins can view all
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  -- Admins can view organization logs
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = audit_logs.record_id
      AND o.id = get_user_organization_id((SELECT auth.uid()))
    )
  )
  -- Users can view their own logs
  OR (SELECT auth.uid()) = user_id
);

-- Consolidated INSERT policy
CREATE POLICY "Insert audit logs"
ON public.audit_logs FOR INSERT
WITH CHECK (
  -- All users can insert their own audit logs
  (SELECT auth.uid()) = user_id
);

-- =====================================================
-- 3. CONSULTATION_SESSIONS TABLE
-- =====================================================

-- Drop existing policies (including the overly permissive one)
DROP POLICY IF EXISTS "Enable read access for all users" ON public.consultation_sessions;
DROP POLICY IF EXISTS "Super admins can manage consultation sessions" ON public.consultation_sessions;
DROP POLICY IF EXISTS "Users can create their own sessions" ON public.consultation_sessions;
DROP POLICY IF EXISTS "Users can delete their own sessions" ON public.consultation_sessions;
DROP POLICY IF EXISTS "Users can update their own sessions" ON public.consultation_sessions;
DROP POLICY IF EXISTS "Users can view their own sessions" ON public.consultation_sessions;

-- Consolidated SELECT policy (REMOVED the "true" policy for security!)
CREATE POLICY "Select consultation sessions"
ON public.consultation_sessions FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (SELECT auth.uid()) = user_id
);

-- Consolidated INSERT policy
CREATE POLICY "Insert consultation sessions"
ON public.consultation_sessions FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (SELECT auth.uid()) = user_id
);

-- Consolidated UPDATE policy
CREATE POLICY "Update consultation sessions"
ON public.consultation_sessions FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (SELECT auth.uid()) = user_id
);

-- Consolidated DELETE policy
CREATE POLICY "Delete consultation sessions"
ON public.consultation_sessions FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (SELECT auth.uid()) = user_id
);

-- =====================================================
-- 4. INTERACTIONS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage interactions" ON public.interactions;
DROP POLICY IF EXISTS "Super admins can manage interactions" ON public.interactions;
DROP POLICY IF EXISTS "Users can create interactions" ON public.interactions;
DROP POLICY IF EXISTS "Users can view their organization interactions" ON public.interactions;

-- Consolidated SELECT policy
CREATE POLICY "Select interactions"
ON public.interactions FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
  OR organization_id = get_user_organization_id((SELECT auth.uid()))
);

-- Consolidated INSERT policy
CREATE POLICY "Insert interactions"
ON public.interactions FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
  OR (SELECT auth.uid()) = created_by
);

-- Consolidated UPDATE policy
CREATE POLICY "Update interactions"
ON public.interactions FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
);

-- Consolidated DELETE policy
CREATE POLICY "Delete interactions"
ON public.interactions FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
);

-- =====================================================
-- 5. INVOICE_LINES TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage invoice lines for their org" ON public.invoice_lines;
DROP POLICY IF EXISTS "Super admins can manage all invoice lines" ON public.invoice_lines;
DROP POLICY IF EXISTS "Users can view invoice lines for their org" ON public.invoice_lines;

-- Consolidated SELECT policy
CREATE POLICY "Select invoice lines"
ON public.invoice_lines FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR EXISTS (
    SELECT 1 FROM invoices i
    WHERE i.id = invoice_lines.invoice_id
    AND i.organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- Consolidated INSERT policy
CREATE POLICY "Insert invoice lines"
ON public.invoice_lines FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND EXISTS (
      SELECT 1 FROM invoices i
      WHERE i.id = invoice_lines.invoice_id
      AND i.organization_id = get_user_organization_id((SELECT auth.uid()))
    )
  )
);

-- Consolidated UPDATE policy
CREATE POLICY "Update invoice lines"
ON public.invoice_lines FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND EXISTS (
      SELECT 1 FROM invoices i
      WHERE i.id = invoice_lines.invoice_id
      AND i.organization_id = get_user_organization_id((SELECT auth.uid()))
    )
  )
);

-- Consolidated DELETE policy
CREATE POLICY "Delete invoice lines"
ON public.invoice_lines FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND EXISTS (
      SELECT 1 FROM invoices i
      WHERE i.id = invoice_lines.invoice_id
      AND i.organization_id = get_user_organization_id((SELECT auth.uid()))
    )
  )
);

-- =====================================================
-- 6. INVOICES TABLE (also had multiple policies)
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage organization invoices" ON public.invoices;
DROP POLICY IF EXISTS "Super admins can manage all invoices" ON public.invoices;
DROP POLICY IF EXISTS "Users can view organization invoices" ON public.invoices;

-- Consolidated SELECT policy
CREATE POLICY "Select invoices"
ON public.invoices FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR organization_id = get_user_organization_id((SELECT auth.uid()))
);

-- Consolidated INSERT policy
CREATE POLICY "Insert invoices"
ON public.invoices FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- Consolidated UPDATE policy
CREATE POLICY "Update invoices"
ON public.invoices FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- Consolidated DELETE policy
CREATE POLICY "Delete invoices"
ON public.invoices FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- =====================================================
-- 7. ORGANIZATION_DOCUMENTS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage organization documents" ON public.organization_documents;
DROP POLICY IF EXISTS "Super admins can manage all documents" ON public.organization_documents;
DROP POLICY IF EXISTS "Users can view organization documents" ON public.organization_documents;

-- Consolidated SELECT policy
CREATE POLICY "Select organization documents"
ON public.organization_documents FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR organization_id = get_user_organization_id((SELECT auth.uid()))
);

-- Consolidated INSERT policy
CREATE POLICY "Insert organization documents"
ON public.organization_documents FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- Consolidated UPDATE policy
CREATE POLICY "Update organization documents"
ON public.organization_documents FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- Consolidated DELETE policy
CREATE POLICY "Delete organization documents"
ON public.organization_documents FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR (
    has_role((SELECT auth.uid()), 'admin'::app_role)
    AND organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- =====================================================
-- 8. ORGANIZATIONS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage organizations" ON public.organizations;
DROP POLICY IF EXISTS "Super admins can manage organizations" ON public.organizations;
DROP POLICY IF EXISTS "Users can view their organization" ON public.organizations;

-- Consolidated SELECT policy
CREATE POLICY "Select organizations"
ON public.organizations FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
  OR id = get_user_organization_id((SELECT auth.uid()))
  OR EXISTS (
    SELECT 1 FROM get_sub_orgs(get_user_organization_id((SELECT auth.uid()))) sub_org_id
    WHERE sub_org_id = organizations.id
  )
);

-- Consolidated INSERT policy (admins and super_admins only)
CREATE POLICY "Insert organizations"
ON public.organizations FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
);

-- Consolidated UPDATE policy
CREATE POLICY "Update organizations"
ON public.organizations FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
);

-- Consolidated DELETE policy
CREATE POLICY "Delete organizations"
ON public.organizations FOR DELETE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
);

-- =====================================================
-- 9. PROFILES TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view profiles in their organization" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- Consolidated SELECT policy
CREATE POLICY "Select profiles"
ON public.profiles FOR SELECT
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
  OR (SELECT auth.uid()) = user_id
  OR (
    organization_id IS NOT NULL
    AND organization_id = get_user_organization_id((SELECT auth.uid()))
  )
);

-- Consolidated INSERT policy
CREATE POLICY "Insert profiles"
ON public.profiles FOR INSERT
WITH CHECK (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
);

-- Consolidated UPDATE policy
CREATE POLICY "Update profiles"
ON public.profiles FOR UPDATE
USING (
  has_role((SELECT auth.uid()), 'super_admin'::app_role)
  OR has_role((SELECT auth.uid()), 'admin'::app_role)
  OR (SELECT auth.uid()) = user_id
);