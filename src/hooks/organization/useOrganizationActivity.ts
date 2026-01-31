import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Interaction = Database["public"]["Tables"]["interactions"]["Row"];

export type ActivityItem = {
  id: string;
  type: "interaction" | "audit";
  created_at: string;
  interaction_type?: string | null;
  description?: string;
  created_by_name?: string | null;
  action?: string;
  changes?: string | null;
  user_name?: string | null;
  profileLookup?: Map<string, string | null>;
};

export interface UseOrganizationActivityProps {
  organizationId: string | undefined;
}

export function useOrganizationActivity({ organizationId }: UseOrganizationActivityProps) {
  // Fetch interactions
  const { data: interactions, isLoading: interactionsLoading } = useQuery({
    queryKey: ["organization-interactions", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const { data, error } = await supabase
        .from("interactions")
        .select("*, created_by_profile:profiles!interactions_created_by_fkey(full_name)")
        .eq("organization_id", organizationId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!organizationId,
  });

  // Fetch audit logs
  const { data: auditLogs, isLoading: auditLogsLoading } = useQuery({
    queryKey: ["organization-audit-logs", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const { data: logs, error } = await supabase
        .from("audit_logs")
        .select("*")
        .eq("record_id", organizationId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Audit logs fetch error:", error);
        return [];
      }

      if (!logs || logs.length === 0) return [];

      const userIds = [...new Set(logs.map((l) => l.user_id))];
      const referencedProfileIds: string[] = [];
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      for (const log of logs) {
        if (log.changes) {
          try {
            const changes = typeof log.changes === "string" ? JSON.parse(log.changes) : log.changes;
            if (Array.isArray(changes)) {
              for (const change of changes) {
                const isReferenceField =
                  change.field?.endsWith("_id") ||
                  ["primary_contact_id", "account_manager_id", "created_by"].includes(change.field);
                if (isReferenceField) {
                  if (change.old_value && typeof change.old_value === "string" && uuidRegex.test(change.old_value)) {
                    referencedProfileIds.push(change.old_value);
                  }
                  if (change.new_value && typeof change.new_value === "string" && uuidRegex.test(change.new_value)) {
                    referencedProfileIds.push(change.new_value);
                  }
                }
              }
            }
          } catch {
            // Ignore parse errors
          }
        }
      }

      const allProfileIds = [...new Set([...userIds, ...referencedProfileIds])];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, user_id, full_name")
        .or(`user_id.in.(${allProfileIds.join(",")}),id.in.(${allProfileIds.join(",")})`);

      const profileByUserId = new Map(
        profiles?.filter((p) => p.user_id).map((p) => [p.user_id, p.full_name]) || []
      );
      const profileById = new Map(profiles?.map((p) => [p.id, p.full_name]) || []);

      return logs.map((log) => ({
        ...log,
        user_name: profileByUserId.get(log.user_id) || profileById.get(log.user_id) || null,
        _profileLookup: profileById,
      }));
    },
    enabled: !!organizationId,
  });

  // Combined activity feed
  const combinedActivity = useMemo((): ActivityItem[] => {
    const items: ActivityItem[] = [];

    if (interactions) {
      for (const i of interactions) {
        items.push({
          id: i.id,
          type: "interaction",
          created_at: i.created_at || new Date().toISOString(),
          interaction_type: i.interaction_type,
          description: i.description,
          created_by_name: i.created_by_profile?.full_name,
        });
      }
    }

    if (auditLogs) {
      for (const a of auditLogs) {
        items.push({
          id: a.id,
          type: "audit",
          created_at: a.created_at,
          action: a.action,
          changes: typeof a.changes === "string" ? a.changes : JSON.stringify(a.changes),
          user_name: a.user_name,
          profileLookup: a._profileLookup,
        });
      }
    }

    items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return items;
  }, [interactions, auditLogs]);

  return {
    interactions,
    auditLogs,
    combinedActivity,
    interactionsLoading,
    auditLogsLoading,
    activityLoading: interactionsLoading || auditLogsLoading,
  };
}
