-- Fix RLS policies to use (select auth.uid()) for better performance
-- This prevents re-evaluation of auth functions for each row

-- ============ USER_ROLES ============
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles" ON public.user_roles
  FOR SELECT USING ((select auth.uid()) = user_id);

-- ============ PROFILES ============
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can view profiles in their organization" ON public.profiles;
CREATE POLICY "Users can view profiles in their organization" ON public.profiles
  FOR SELECT USING (
    ((select auth.uid()) = user_id) OR 
    (organization_id IS NOT NULL AND organization_id = get_user_organization_id((select auth.uid())))
  );

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (has_role((select auth.uid()), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile" ON public.profiles
  FOR UPDATE USING (has_role((select auth.uid()), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can insert profiles" ON public.profiles;
CREATE POLICY "Admins can insert profiles" ON public.profiles
  FOR INSERT WITH CHECK (has_role((select auth.uid()), 'admin'::app_role));

DROP POLICY IF EXISTS "Super admins can view all profiles" ON public.profiles;
CREATE POLICY "Super admins can view all profiles" ON public.profiles
  FOR SELECT USING (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Super admins can update any profile" ON public.profiles;
CREATE POLICY "Super admins can update any profile" ON public.profiles
  FOR UPDATE USING (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Super admins can insert profiles" ON public.profiles;
CREATE POLICY "Super admins can insert profiles" ON public.profiles
  FOR INSERT WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

-- ============ CONSULTATION_SESSIONS ============
DROP POLICY IF EXISTS "Users can view their own sessions" ON public.consultation_sessions;
CREATE POLICY "Users can view their own sessions" ON public.consultation_sessions
  FOR SELECT USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can create their own sessions" ON public.consultation_sessions;
CREATE POLICY "Users can create their own sessions" ON public.consultation_sessions
  FOR INSERT WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update their own sessions" ON public.consultation_sessions;
CREATE POLICY "Users can update their own sessions" ON public.consultation_sessions
  FOR UPDATE USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete their own sessions" ON public.consultation_sessions;
CREATE POLICY "Users can delete their own sessions" ON public.consultation_sessions
  FOR DELETE USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Super admins can manage consultation sessions" ON public.consultation_sessions;
CREATE POLICY "Super admins can manage consultation sessions" ON public.consultation_sessions
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

-- ============ TRANSCRIPTIONS ============
DROP POLICY IF EXISTS "Users can view their own transcriptions" ON public."Transcriptions";
CREATE POLICY "Users can view their own transcriptions" ON public."Transcriptions"
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id AND cs.user_id = (select auth.uid())
  ));

DROP POLICY IF EXISTS "Users can insert transcriptions for their own sessions" ON public."Transcriptions";
CREATE POLICY "Users can insert transcriptions for their own sessions" ON public."Transcriptions"
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id AND cs.user_id = (select auth.uid())
  ));

DROP POLICY IF EXISTS "Users can delete their own transcriptions" ON public."Transcriptions";
CREATE POLICY "Users can delete their own transcriptions" ON public."Transcriptions"
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM consultation_sessions cs
    WHERE cs.id = "Transcriptions".session_id AND cs.user_id = (select auth.uid())
  ));

DROP POLICY IF EXISTS "Service role can insert transcriptions" ON public."Transcriptions";
CREATE POLICY "Service role can insert transcriptions" ON public."Transcriptions"
  FOR INSERT WITH CHECK ((select auth.role()) = 'service_role'::text);

DROP POLICY IF EXISTS "Super admins can manage transcriptions" ON public."Transcriptions";
CREATE POLICY "Super admins can manage transcriptions" ON public."Transcriptions"
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

-- ============ ORGANIZATIONS ============
DROP POLICY IF EXISTS "Admins can manage organizations" ON public.organizations;
CREATE POLICY "Admins can manage organizations" ON public.organizations
  FOR ALL USING (has_role((select auth.uid()), 'admin'::app_role));

DROP POLICY IF EXISTS "Super admins can manage organizations" ON public.organizations;
CREATE POLICY "Super admins can manage organizations" ON public.organizations
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Users can view their organization" ON public.organizations;
CREATE POLICY "Users can view their organization" ON public.organizations
  FOR SELECT USING (
    (id = get_user_organization_id((select auth.uid()))) OR 
    (EXISTS (SELECT 1 FROM get_sub_orgs(get_user_organization_id((select auth.uid()))) sub_org_id WHERE sub_org_id = organizations.id))
  );

-- ============ AUDIT_LOGS ============
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.audit_logs;
CREATE POLICY "Users can view their own audit logs" ON public.audit_logs
  FOR SELECT USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert their own audit logs" ON public.audit_logs;
CREATE POLICY "Users can insert their own audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view organization audit logs" ON public.audit_logs;
CREATE POLICY "Admins can view organization audit logs" ON public.audit_logs
  FOR SELECT USING (
    has_role((select auth.uid()), 'admin'::app_role) AND 
    EXISTS (SELECT 1 FROM organizations o WHERE o.id = audit_logs.record_id AND o.id = get_user_organization_id((select auth.uid())))
  );

DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.audit_logs;
CREATE POLICY "Admins can insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (has_role((select auth.uid()), 'admin'::app_role) AND (select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Super admins can view all audit logs" ON public.audit_logs;
CREATE POLICY "Super admins can view all audit logs" ON public.audit_logs
  FOR SELECT USING (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Super admins can insert audit logs" ON public.audit_logs;
CREATE POLICY "Super admins can insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role) AND (select auth.uid()) = user_id);

-- ============ INTERACTIONS ============
DROP POLICY IF EXISTS "Admins can manage interactions" ON public.interactions;
CREATE POLICY "Admins can manage interactions" ON public.interactions
  FOR ALL USING (has_role((select auth.uid()), 'admin'::app_role));

DROP POLICY IF EXISTS "Super admins can manage interactions" ON public.interactions;
CREATE POLICY "Super admins can manage interactions" ON public.interactions
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Users can view their organization interactions" ON public.interactions;
CREATE POLICY "Users can view their organization interactions" ON public.interactions
  FOR SELECT USING (organization_id = get_user_organization_id((select auth.uid())));

DROP POLICY IF EXISTS "Users can create interactions" ON public.interactions;
CREATE POLICY "Users can create interactions" ON public.interactions
  FOR INSERT WITH CHECK ((select auth.uid()) = created_by);

-- ============ ORGANIZATION_DOCUMENTS ============
DROP POLICY IF EXISTS "Super admins can manage all documents" ON public.organization_documents;
CREATE POLICY "Super admins can manage all documents" ON public.organization_documents
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Admins can manage organization documents" ON public.organization_documents;
CREATE POLICY "Admins can manage organization documents" ON public.organization_documents
  FOR ALL USING (has_role((select auth.uid()), 'admin'::app_role) AND organization_id = get_user_organization_id((select auth.uid())))
  WITH CHECK (has_role((select auth.uid()), 'admin'::app_role) AND organization_id = get_user_organization_id((select auth.uid())));

DROP POLICY IF EXISTS "Users can view organization documents" ON public.organization_documents;
CREATE POLICY "Users can view organization documents" ON public.organization_documents
  FOR SELECT USING (organization_id = get_user_organization_id((select auth.uid())));

-- ============ INVOICES ============
DROP POLICY IF EXISTS "Users can view organization invoices" ON public.invoices;
CREATE POLICY "Users can view organization invoices" ON public.invoices
  FOR SELECT USING (organization_id = get_user_organization_id((select auth.uid())));

DROP POLICY IF EXISTS "Super admins can manage all invoices" ON public.invoices;
CREATE POLICY "Super admins can manage all invoices" ON public.invoices
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Admins can manage organization invoices" ON public.invoices;
CREATE POLICY "Admins can manage organization invoices" ON public.invoices
  FOR ALL USING (has_role((select auth.uid()), 'admin'::app_role) AND organization_id = get_user_organization_id((select auth.uid())))
  WITH CHECK (has_role((select auth.uid()), 'admin'::app_role) AND organization_id = get_user_organization_id((select auth.uid())));

-- ============ INVOICE_LINES ============
DROP POLICY IF EXISTS "Super admins can manage all invoice lines" ON public.invoice_lines;
CREATE POLICY "Super admins can manage all invoice lines" ON public.invoice_lines
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

DROP POLICY IF EXISTS "Admins can manage invoice lines for their org" ON public.invoice_lines;
CREATE POLICY "Admins can manage invoice lines for their org" ON public.invoice_lines
  FOR ALL USING (
    has_role((select auth.uid()), 'admin'::app_role) AND 
    EXISTS (SELECT 1 FROM invoices i WHERE i.id = invoice_lines.invoice_id AND i.organization_id = get_user_organization_id((select auth.uid())))
  )
  WITH CHECK (
    has_role((select auth.uid()), 'admin'::app_role) AND 
    EXISTS (SELECT 1 FROM invoices i WHERE i.id = invoice_lines.invoice_id AND i.organization_id = get_user_organization_id((select auth.uid())))
  );

DROP POLICY IF EXISTS "Users can view invoice lines for their org" ON public.invoice_lines;
CREATE POLICY "Users can view invoice lines for their org" ON public.invoice_lines
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM invoices i WHERE i.id = invoice_lines.invoice_id AND i.organization_id = get_user_organization_id((select auth.uid())))
  );

-- ============ PRICING_PLANS ============
DROP POLICY IF EXISTS "Super admins can manage pricing plans" ON public.pricing_plans;
CREATE POLICY "Super admins can manage pricing plans" ON public.pricing_plans
  FOR ALL USING (has_role((select auth.uid()), 'super_admin'::app_role))
  WITH CHECK (has_role((select auth.uid()), 'super_admin'::app_role));

-- ============ ERROR_LOGS ============
DROP POLICY IF EXISTS "Service role can manage error logs" ON public.error_logs;
CREATE POLICY "Service role can manage error logs" ON public.error_logs
  FOR ALL USING ((select auth.role()) = 'service_role'::text)
  WITH CHECK ((select auth.role()) = 'service_role'::text);