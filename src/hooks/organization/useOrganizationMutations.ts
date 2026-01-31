import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuditLog } from "@/hooks/useAuditLog";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";
import type { PersonaType } from "@/contexts/PersonaContext";
import type { OrganizationWithRelations, MemberWithPlan } from "./useOrganizationQueries";

type Organization = Database["public"]["Tables"]["organizations"]["Row"];
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export interface UseOrganizationMutationsProps {
  organizationId: string | undefined;
  organization: OrganizationWithRelations | null | undefined;
  members: MemberWithPlan[] | undefined;
  userId: string | undefined;
}

export function useOrganizationMutations({
  organizationId,
  organization,
  members,
  userId,
}: UseOrganizationMutationsProps) {
  const { t } = useTranslation();
  const { logChange, getChanges } = useAuditLog();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Update organization mutation
  const updateOrgMutation = useMutation({
    mutationFn: async (data: Partial<Organization>) => {
      if (!organizationId || !organization) throw new Error("No organization ID");

      const changes = getChanges(organization, data, [
        "name",
        "pricing_plan_id",
        "mrr_value",
        "contract_start_date",
        "contract_end_date",
        "billing_address",
        "status",
        "website",
        "invoice_email",
        "invoice_reference",
        "primary_contact_id",
      ]);

      const { error } = await supabase.from("organizations").update(data).eq("id", organizationId);
      if (error) throw error;

      if (changes.length > 0) {
        await logChange({
          tableName: "organizations",
          recordId: organizationId,
          action: "update",
          changes,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.updated"),
        description: t("orgDetail.toast.organizationUpdated"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.updateError"),
        variant: "destructive",
      });
    },
  });

  // Create interaction mutation
  const createInteractionMutation = useMutation({
    mutationFn: async (data: { interaction_type: string; description: string }) => {
      if (!organizationId || !userId) throw new Error("Missing data");
      const { error } = await supabase.from("interactions").insert({
        organization_id: organizationId,
        interaction_type: data.interaction_type,
        description: data.description,
        created_by: userId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-interactions", organizationId] });
      toast({
        title: t("orgDetail.toast.interactionRegistered"),
        description: t("orgDetail.toast.activitySaved"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.interactionError"),
        variant: "destructive",
      });
    },
  });

  // Create new employee mutation
  const createEmployeeMutation = useMutation({
    mutationFn: async (data: { full_name: string; email: string; phone_number: string; job_title: string }) => {
      if (!organizationId) throw new Error("No organization ID");
      const { error } = await supabase.from("profiles").insert({
        full_name: data.full_name,
        email: data.email || null,
        phone_number: data.phone_number || null,
        job_title: data.job_title || null,
        organization_id: organizationId,
        user_id: crypto.randomUUID(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      toast({
        title: t("orgDetail.toast.employeeAdded"),
        description: t("orgDetail.toast.employeeRegistered"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.addEmployeeError"),
        variant: "destructive",
      });
    },
  });

  // Link existing profile mutation
  const linkProfileMutation = useMutation({
    mutationFn: async (profileId: string) => {
      if (!organizationId) throw new Error("No organization ID");
      const { error } = await supabase
        .from("profiles")
        .update({ organization_id: organizationId })
        .eq("id", profileId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["unassigned-profiles"] });
      toast({
        title: t("orgDetail.toast.profileLinked"),
        description: t("orgDetail.toast.profileLinkedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.linkError"),
        variant: "destructive",
      });
    },
  });

  // Verify member mutation
  const verifyMemberMutation = useMutation({
    mutationFn: async (profileId: string) => {
      const { error } = await supabase.from("profiles").update({ is_verified: true }).eq("id", profileId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      toast({
        title: t("orgDetail.toast.verified"),
        description: t("orgDetail.toast.verifiedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.verifyError"),
        variant: "destructive",
      });
    },
  });

  // Update member pricing plan mutation
  const updateMemberPricingPlanMutation = useMutation({
    mutationFn: async ({
      profileId,
      pricingPlanId,
      oldPlanName,
      newPlanName,
    }: {
      profileId: string;
      pricingPlanId: string | null;
      memberName: string;
      oldPlanName: string | null;
      newPlanName: string | null;
    }) => {
      const { error } = await supabase
        .from("profiles")
        .update({ pricing_plan_id: pricingPlanId })
        .eq("id", profileId);
      if (error) throw error;

      if (organizationId) {
        await logChange({
          tableName: "profiles",
          recordId: organizationId,
          action: "update",
          changes: [
            {
              field: "member_pricing_plan",
              old_value: oldPlanName || "Ingen",
              new_value: newPlanName || "Ingen",
            },
          ],
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.pricingUpdated"),
        description: t("orgDetail.toast.pricingUpdatedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.pricingError"),
        variant: "destructive",
      });
    },
  });

  // Update member persona mutation
  const updateMemberPersonaMutation = useMutation({
    mutationFn: async ({ profileId, persona }: { profileId: string; persona: PersonaType }) => {
      const { error } = await supabase.from("profiles").update({ persona }).eq("id", profileId);
      if (error) throw error;

      if (organizationId) {
        const member = members?.find((m) => m.id === profileId);
        await logChange({
          tableName: "profiles",
          recordId: organizationId,
          action: "update",
          changes: [
            {
              field: "member_persona",
              old_value: member?.persona || "Ingen",
              new_value: persona || "Ingen",
            },
          ],
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.personaUpdated"),
        description: t("orgDetail.toast.memberPersonaChanged"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.personaError"),
        variant: "destructive",
      });
    },
  });

  // Update organization persona mutation (cascades to all members)
  const updateOrgPersonaMutation = useMutation({
    mutationFn: async (persona: PersonaType) => {
      if (!organizationId) throw new Error("No organization ID");

      const { error } = await supabase
        .from("profiles")
        .update({ persona })
        .eq("organization_id", organizationId);
      if (error) throw error;

      const oldPersonas = [...new Set(members?.map((m) => m.persona).filter(Boolean))];
      await logChange({
        tableName: "organizations",
        recordId: organizationId,
        action: "update",
        changes: [
          {
            field: "organization_persona",
            old_value: oldPersonas.join(", ") || "Blandet/Ingen",
            new_value: persona || "Ingen",
          },
        ],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.personaUpdated"),
        description: t("orgDetail.toast.allEmployeesMoved"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.orgPersonaError"),
        variant: "destructive",
      });
    },
  });

  // Update member mutation
  const updateMemberMutation = useMutation({
    mutationFn: async (data: {
      profileId: string;
      full_name: string;
      email: string;
      phone_number: string;
      job_title: string;
      department: string;
      notes: string;
      oldFullName?: string;
    }) => {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: data.full_name || null,
          email: data.email || null,
          phone_number: data.phone_number || null,
          job_title: data.job_title || null,
          department: data.department || null,
          notes: data.notes || null,
        })
        .eq("id", data.profileId);
      if (error) throw error;

      if (organizationId) {
        await logChange({
          tableName: "profiles",
          recordId: organizationId,
          action: "update",
          changes: [
            {
              field: "member_profile",
              old_value: data.oldFullName || t("common.unknown"),
              new_value: data.full_name || t("common.unknown"),
            },
          ],
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.employeeUpdated"),
        description: t("orgDetail.toast.infoSaved"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.updateEmployeeError"),
        variant: "destructive",
      });
    },
  });

  // Delete member mutation
  const deleteMemberMutation = useMutation({
    mutationFn: async (member: Profile) => {
      const { error } = await supabase
        .from("profiles")
        .update({ organization_id: null })
        .eq("id", member.id);
      if (error) throw error;

      if (organizationId) {
        await logChange({
          tableName: "profiles",
          recordId: organizationId,
          action: "member_removed",
          changes: [
            {
              field: "member_removed",
              old_value: JSON.stringify({
                profile_id: member.id,
                full_name: member.full_name,
                email: member.email,
              }),
              new_value: null,
            },
          ],
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.employeeRemoved"),
        description: t("orgDetail.toast.employeeRemovedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.removeError"),
        variant: "destructive",
      });
    },
  });

  // Restore removed member mutation
  const restoreMemberMutation = useMutation({
    mutationFn: async (profile: Profile & { removed_at?: string | null }) => {
      if (!organizationId) throw new Error("No organization ID");

      const { error } = await supabase
        .from("profiles")
        .update({ organization_id: organizationId })
        .eq("id", profile.id);
      if (error) throw error;

      await logChange({
        tableName: "profiles",
        recordId: organizationId,
        action: "member_restored",
        changes: [
          {
            field: "member_restored",
            old_value: null,
            new_value: JSON.stringify({
              profile_id: profile.id,
              full_name: profile.full_name,
              email: profile.email,
            }),
          },
        ],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["removed-members", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.employeeRestored"),
        description: t("orgDetail.toast.employeeRestoredDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.restoreError"),
        variant: "destructive",
      });
    },
  });

  // Set primary contact mutation
  const setPrimaryContactMutation = useMutation({
    mutationFn: async (profileId: string | null) => {
      if (!organizationId) throw new Error("No organization ID");
      const { error } = await supabase
        .from("organizations")
        .update({ primary_contact_id: profileId })
        .eq("id", organizationId);
      if (error) throw error;

      await logChange({
        tableName: "organizations",
        recordId: organizationId,
        action: "update",
        changes: [
          {
            field: "primary_contact_id",
            old_value: organization?.primary_contact_id || null,
            new_value: profileId,
          },
        ],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-audit-logs", organizationId] });
      toast({
        title: t("orgDetail.toast.primaryContactUpdated"),
        description: t("orgDetail.toast.primaryContactSaved"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("orgDetail.toast.primaryContactError"),
        variant: "destructive",
      });
    },
  });

  return {
    updateOrgMutation,
    createInteractionMutation,
    createEmployeeMutation,
    linkProfileMutation,
    verifyMemberMutation,
    updateMemberPricingPlanMutation,
    updateMemberPersonaMutation,
    updateOrgPersonaMutation,
    updateMemberMutation,
    deleteMemberMutation,
    restoreMemberMutation,
    setPrimaryContactMutation,
    toast,
    t,
    queryClient,
  };
}
