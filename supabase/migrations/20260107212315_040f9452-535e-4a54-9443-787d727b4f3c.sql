-- Fix linter: function search_path mutable
CREATE OR REPLACE FUNCTION public.get_sub_orgs(root_org_id uuid)
RETURNS SETOF uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
    RETURN QUERY
    WITH RECURSIVE org_tree AS (
        SELECT id FROM organizations WHERE id = root_org_id
        UNION ALL
        SELECT o.id FROM organizations o
        JOIN org_tree ot ON o.parent_id = ot.id
    )
    SELECT id FROM org_tree;
END;
$function$;

-- Fix linter: RLS enabled but no policies (lock down error_logs)
ALTER TABLE public.error_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role can manage error logs" ON public.error_logs;
CREATE POLICY "Service role can manage error logs"
ON public.error_logs
FOR ALL
USING (auth.role() = 'service_role'::text)
WITH CHECK (auth.role() = 'service_role'::text);
