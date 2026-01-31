import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export type PrimaryContact = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone_number: string | null;
};

export type PricingPlan = {
  id: string;
  name: string;
  price: number;
  interval: string;
};

export type OrganizationWithRelations = Organization & {
  primary_contact?: PrimaryContact | null;
  pricing_plan?: PricingPlan | null;
};

export type MemberWithPlan = Profile & {
  pricing_plan?: { id: string; name: string; price: number; interval: string } | null;
};

export interface UseOrganizationQueriesProps {
  organizationId: string | undefined;
  isSuperAdmin: boolean;
}

export function useOrganizationQueries({ organizationId, isSuperAdmin }: UseOrganizationQueriesProps) {
  // Fetch organization details with primary contact and pricing plan
  const { data: organization, isLoading: orgLoading } = useQuery({
    queryKey: ["organization", organizationId],
    queryFn: async () => {
      if (!organizationId) return null;
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .eq("id", organizationId)
        .maybeSingle();
      if (error) throw error;

      let result: OrganizationWithRelations = { ...data, primary_contact: null, pricing_plan: null };

      if (data?.primary_contact_id) {
        const { data: contact } = await supabase
          .from("profiles")
          .select("id, full_name, email, phone_number")
          .eq("id", data.primary_contact_id)
          .maybeSingle();
        result = { ...result, primary_contact: contact };
      }

      if (data?.pricing_plan_id) {
        const { data: plan } = await supabase
          .from("pricing_plans")
          .select("id, name, price, interval")
          .eq("id", data.pricing_plan_id)
          .maybeSingle();
        result = { ...result, pricing_plan: plan };
      }

      return result;
    },
    enabled: !!organizationId,
  });

  // Fetch parent organization if exists
  const { data: parentOrg } = useQuery({
    queryKey: ["parent-organization", organization?.parent_id],
    queryFn: async () => {
      if (!organization?.parent_id) return null;
      const { data, error } = await supabase
        .from("organizations")
        .select("id, name")
        .eq("id", organization.parent_id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!organization?.parent_id,
  });

  // Fetch child organizations
  const { data: childOrgs } = useQuery({
    queryKey: ["child-organizations", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const { data, error } = await supabase
        .from("organizations")
        .select("id, name, status")
        .eq("parent_id", organizationId)
        .order("name");
      if (error) throw error;
      return data;
    },
    enabled: !!organizationId,
  });

  // Fetch members with pricing plans
  const { data: members, isLoading: membersLoading } = useQuery({
    queryKey: ["organization-members", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const { data, error } = await supabase
        .from("profiles")
        .select("*, pricing_plan:pricing_plans(id, name, price, interval)")
        .eq("organization_id", organizationId)
        .order("full_name");
      if (error) throw error;
      return data as MemberWithPlan[];
    },
    enabled: !!organizationId,
  });

  // Get the primary persona from organization members
  const organizationPersona = useMemo(() => {
    if (!members || members.length === 0) return null;
    const personas = members.map((m) => m.persona).filter(Boolean);
    if (personas.length === 0) return null;
    const counts: Record<string, number> = {};
    personas.forEach((p) => {
      counts[p!] = (counts[p!] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  }, [members]);

  // Fetch pricing plans filtered by organization's persona
  const { data: pricingPlans } = useQuery({
    queryKey: ["pricing-plans", organizationPersona],
    queryFn: async () => {
      let query = supabase
        .from("pricing_plans")
        .select("id, name, price, interval, persona")
        .eq("is_active", true)
        .order("sort_order");

      if (organizationPersona) {
        query = query.or(`persona.eq.${organizationPersona},persona.is.null`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  // Fetch user roles for members
  const { data: memberRoles } = useQuery({
    queryKey: ["member-roles", organizationId],
    queryFn: async () => {
      if (!members || members.length === 0) return {};

      const userIds = members.filter((m) => m.user_id).map((m) => m.user_id);
      if (userIds.length === 0) return {};

      const { data, error } = await supabase
        .from("user_roles")
        .select("user_id, role")
        .in("user_id", userIds);

      if (error) throw error;

      const rolesMap: Record<string, string[]> = {};
      for (const row of data || []) {
        if (!rolesMap[row.user_id]) {
          rolesMap[row.user_id] = [];
        }
        rolesMap[row.user_id].push(row.role);
      }
      return rolesMap;
    },
    enabled: !!members && members.length > 0,
  });

  // Fetch invoice statistics
  const { data: invoiceStats } = useQuery({
    queryKey: ["organization-invoice-stats", organizationId],
    queryFn: async () => {
      if (!organizationId) return null;
      const { data, error } = await supabase
        .from("invoices")
        .select("id, gross_amount, status, paid_amount")
        .eq("organization_id", organizationId);

      if (error) {
        console.error("Invoice stats fetch error:", error);
        return null;
      }

      const totalInvoices = data?.length || 0;
      const totalAmount = data?.reduce((sum, inv) => sum + Number(inv.gross_amount || 0), 0) || 0;
      const paidAmount = data?.reduce((sum, inv) => sum + Number(inv.paid_amount || 0), 0) || 0;
      const unpaidInvoices =
        data?.filter((inv) => inv.status !== "paid" && inv.status !== "cancelled") || [];
      const outstandingAmount = unpaidInvoices.reduce(
        (sum, inv) => sum + (Number(inv.gross_amount || 0) - Number(inv.paid_amount || 0)),
        0
      );

      return {
        totalInvoices,
        totalAmount,
        paidAmount,
        outstandingAmount,
        unpaidCount: unpaidInvoices.length,
      };
    },
    enabled: !!organizationId,
  });

  // Fetch removed members from audit logs (for SuperAdmin only)
  const { data: removedMembers, isLoading: removedMembersLoading } = useQuery({
    queryKey: ["removed-members", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];

      const { data: logs, error } = await supabase
        .from("audit_logs")
        .select("*")
        .eq("record_id", organizationId)
        .eq("action", "member_removed")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (!logs || logs.length === 0) return [];

      const profileIds: string[] = [];
      const removedInfo: Record<string, { removedAt: string; fullName: string; email: string }> = {};

      for (const log of logs) {
        try {
          const changes = typeof log.changes === "string" ? JSON.parse(log.changes) : log.changes;
          if (Array.isArray(changes)) {
            for (const change of changes) {
              if (change.field === "member_removed" && change.old_value) {
                const parsed =
                  typeof change.old_value === "string" ? JSON.parse(change.old_value) : change.old_value;
                if (parsed.profile_id) {
                  profileIds.push(parsed.profile_id);
                  removedInfo[parsed.profile_id] = {
                    removedAt: log.created_at,
                    fullName: parsed.full_name || "",
                    email: parsed.email || "",
                  };
                }
              }
            }
          }
        } catch {
          // Ignore parse errors
        }
      }

      if (profileIds.length === 0) return [];

      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .in("id", profileIds)
        .or(`organization_id.is.null,organization_id.neq.${organizationId}`);

      if (profileError) throw profileError;

      return (profiles || []).map((profile) => ({
        ...profile,
        removed_at: removedInfo[profile.id]?.removedAt || null,
      }));
    },
    enabled: !!organizationId && isSuperAdmin,
  });

  return {
    organization,
    parentOrg,
    childOrgs,
    members,
    memberRoles,
    pricingPlans,
    invoiceStats,
    removedMembers,
    organizationPersona,
    orgLoading,
    membersLoading,
    removedMembersLoading,
  };
}
