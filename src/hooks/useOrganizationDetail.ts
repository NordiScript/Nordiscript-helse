import { useAuth } from "@/hooks/useAuth";
import { useAdminRole } from "@/hooks/useAdminRole";
import {
  useOrganizationQueries,
  useOrganizationActivity,
  useOrganizationMutations,
} from "./organization";

// Re-export types for backward compatibility
export type {
  Organization,
  Profile,
  OrganizationWithRelations,
  MemberWithPlan,
} from "./organization";

export type {
  Interaction,
  ActivityItem,
} from "./organization";

export interface UseOrganizationDetailProps {
  organizationId: string | undefined;
}

/**
 * Orchestrator hook that combines all organization-related queries and mutations.
 * Split into smaller hooks for maintainability:
 * - useOrganizationQueries: Core data fetching
 * - useOrganizationActivity: Interactions and audit logs
 * - useOrganizationMutations: All data modifications
 */
export function useOrganizationDetail({ organizationId }: UseOrganizationDetailProps) {
  const { user } = useAuth();
  const { isAdmin, isSuperAdmin } = useAdminRole();
  const hasAdminAccess = isAdmin || isSuperAdmin;

  // Core queries
  const queries = useOrganizationQueries({ organizationId, isSuperAdmin });

  // Activity feed (interactions + audit logs)
  const activity = useOrganizationActivity({ organizationId });

  // All mutations
  const mutations = useOrganizationMutations({
    organizationId,
    organization: queries.organization,
    members: queries.members,
    userId: user?.id,
  });

  return {
    // Data from queries
    organization: queries.organization,
    parentOrg: queries.parentOrg,
    childOrgs: queries.childOrgs,
    members: queries.members,
    memberRoles: queries.memberRoles,
    pricingPlans: queries.pricingPlans,
    invoiceStats: queries.invoiceStats,
    removedMembers: queries.removedMembers,
    organizationPersona: queries.organizationPersona,

    // Activity data
    interactions: activity.interactions,
    auditLogs: activity.auditLogs,
    combinedActivity: activity.combinedActivity,

    // Loading states
    orgLoading: queries.orgLoading,
    membersLoading: queries.membersLoading,
    removedMembersLoading: queries.removedMembersLoading,
    interactionsLoading: activity.interactionsLoading,
    auditLogsLoading: activity.auditLogsLoading,
    activityLoading: activity.activityLoading,

    // Access control
    hasAdminAccess,
    isSuperAdmin,
    user,

    // Mutations
    updateOrgMutation: mutations.updateOrgMutation,
    createInteractionMutation: mutations.createInteractionMutation,
    createEmployeeMutation: mutations.createEmployeeMutation,
    linkProfileMutation: mutations.linkProfileMutation,
    verifyMemberMutation: mutations.verifyMemberMutation,
    updateMemberPricingPlanMutation: mutations.updateMemberPricingPlanMutation,
    updateMemberPersonaMutation: mutations.updateMemberPersonaMutation,
    updateOrgPersonaMutation: mutations.updateOrgPersonaMutation,
    updateMemberMutation: mutations.updateMemberMutation,
    deleteMemberMutation: mutations.deleteMemberMutation,
    restoreMemberMutation: mutations.restoreMemberMutation,
    setPrimaryContactMutation: mutations.setPrimaryContactMutation,

    // Utils
    toast: mutations.toast,
    t: mutations.t,
    queryClient: mutations.queryClient,
  };
}
